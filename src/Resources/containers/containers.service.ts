import { Injectable, NotFoundException, InternalServerErrorException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Container } from './entities/container.entity';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as path from 'path';

const execPromise = promisify(exec);

interface ScannerRecipe {
  baseOs: string;
  packages: string[];
  npmPackages?: string[];
  setupCommands: string[];
}

const PREDEFINED_SCANNER_RECIPES: Record<string, ScannerRecipe> = {
  'pmd:apex': {
    baseOs: 'ubuntu:22.04',
    packages: ['openjdk-17-jdk-headless', 'curl', 'unzip'],
    npmPackages: ['@salesforce/cli'],
    setupCommands: [
      'curl -sSL https://github.com/pmd/pmd/releases/download/pmd_releases%2F7.1.0/pmd-dist-7.1.0-bin.zip -o /tmp/pmd.zip',
      'unzip -q /tmp/pmd.zip -d /opt && ln -s /opt/pmd-bin-7.1.0/bin/pmd /usr/local/bin/pmd',
      'rm /tmp/pmd.zip'
    ]
  },
  'ufw:ubuntu': {
    baseOs: 'ubuntu:22.04',
    packages: ['curl', 'iptables', 'ufw'],
    setupCommands: [
      'echo "Configuring custom UFW network validation engine hooks..."'
    ]
  },
  'linter:alpine': {
    baseOs: 'alpine:3.19',
    packages: ['bash', 'nodejs', 'npm'],
    setupCommands: [
      'echo "Configuring ultra-light structural configuration text parser context..."'
    ]
  }
};

@Injectable()
export class ContainersService {
  private readonly logger = new Logger(ContainersService.name);

  constructor(
    @InjectRepository(Container)
    private readonly containerRepository: Repository<Container>,
  ) {}

  // 1. Asynchronously initialize tracking record and offload compilation to background process
  async create(createContainerDto: CreateContainerDto & { requestedScanners?: string[] }): Promise<Container> {
    const nameSlug = createContainerDto.name.toLowerCase().replace(/\s+/g, '-');
    const imageTag = `compliance-registry.local/${nameSlug}:latest`;

    // Initialize the tracking record placeholder with a status of PENDING
    const initialPayload = {
      name: createContainerDto.name,
      defaultMemory: createContainerDto.defaultMemory,
      imageUrl: imageTag,
      status: 'PENDING' as const,
    };

    const pendingContainer = this.containerRepository.create(initialPayload);
    const savedPlaceholder = await this.containerRepository.save(pendingContainer);

    // FIRE AND FORGET: Hand execution context off to the background thread loop immediately
    this.runBackgroundDockerBuild(savedPlaceholder.id, imageTag, createContainerDto).catch((unhandledError) => {
      this.logger.error(`[CRITICAL] Unhandled async task exception for tracking ID ${savedPlaceholder.id}: ${unhandledError.message}`);
    });

    // Return the placeholder entity immediately to unblock the HTTP thread pipeline
    return savedPlaceholder;
  }

  // 1b. Background worker function isolated completely from client request cycle
  private async runBackgroundDockerBuild(
    containerId: string, 
    imageTag: string, 
    dto: CreateContainerDto & { requestedScanners?: string[] }
  ): Promise<void> {
    this.logger.log(`[ASYNC PIPELINE] Beginning background Docker build process for tracking ID: ${containerId}`);

    let baseOs = 'ubuntu:22.04';
    const systemPackages = new Set<string>();
    const npmPackages = new Set<string>();
    const dynamicSetupCommands: string[] = [];

    if (dto.requestedScanners && dto.requestedScanners.length > 0) {
      for (const token of dto.requestedScanners) {
        const recipe = PREDEFINED_SCANNER_RECIPES[token.toLowerCase()];
        if (!recipe) {
          await this.containerRepository.update(containerId, {
            status: 'FAILED',
            errorLog: `Unsupported scanner recipe token identifier: "${token}"`,
          });
          return;
        }

        baseOs = recipe.baseOs;
        recipe.packages.forEach((pkg) => systemPackages.add(pkg));
        if (recipe.npmPackages) {
          recipe.npmPackages.forEach((npmPkg) => npmPackages.add(npmPkg));
        }
        dynamicSetupCommands.push(...recipe.setupCommands);
      }
    }

    let dockerfileContent = `FROM ${baseOs}\n`;
    dockerfileContent += `ENV DEBIAN_FRONTEND=noninteractive\n`;

    if (systemPackages.size > 0) {
      const packageList = Array.from(systemPackages).join(' ');
      if (baseOs.includes('alpine')) {
        dockerfileContent += `RUN apk add --no-cache ${packageList}\n`;
      } else {
        dockerfileContent += `RUN apt-get update && apt-get install -y --no-install-recommends ${packageList} && rm -rf /var/lib/apt/lists/*\n`;
      }
    }

    if (npmPackages.size > 0) {
      if (!baseOs.includes('alpine')) {
        dockerfileContent += `RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs\n`;
      }
      dockerfileContent += `RUN npm install --global ${Array.from(npmPackages).join(' ')} && npm cache clean --force\n`;
    }

    dynamicSetupCommands.forEach((command) => {
      dockerfileContent += `RUN ${command}\n`;
    });

    if (baseOs.includes('alpine')) {
      dockerfileContent += `RUN adduser -D compliance_worker\nWORKDIR /home/compliance_worker\nUSER compliance_worker\n`;
    } else {
      dockerfileContent += `RUN useradd -m -s /bin/bash compliance_worker\nWORKDIR /home/compliance_worker\nUSER compliance_worker\n`;
    }

    const workspaceId = `build-${Date.now()}`;
    const workspacePath = path.join(__dirname, `../../tmp/${workspaceId}`);
    fs.mkdirSync(workspacePath, { recursive: true });
    fs.writeFileSync(path.join(workspacePath, 'Dockerfile'), dockerfileContent);

    try {
      this.logger.log(`[ASYNC PIPELINE] Invoking local daemon docker build command for tracking ID: ${containerId}`);
      await execPromise(`docker build -t ${imageTag} ${workspacePath}`);
      
      fs.rmSync(workspacePath, { recursive: true, force: true });

      // Build step succeeded! Update tracking status metrics to COMPLETED
      await this.containerRepository.update(containerId, {
        status: 'COMPLETED',
      });
      this.logger.log(`[ASYNC PIPELINE] Container compilation complete. Asset locked under tracking ID: ${containerId}`);

    } catch (buildError: any) {
      this.logger.error(`[ASYNC PIPELINE] Docker build execution failed for tracking ID ${containerId}: ${buildError.message}`);
      
      if (fs.existsSync(workspacePath)) {
        fs.rmSync(workspacePath, { recursive: true, force: true });
      }

      // Build step failed. Log error context stack directly onto the entity row
      await this.containerRepository.update(containerId, {
        status: 'FAILED',
        errorLog: buildError.message,
      });
    }
  }

  // 2. Fetch all container specs
  async findAll(): Promise<Container[]> {
    return await this.containerRepository.find();
  }

  // 3. Find one specific container profile by its UUID string identifier
  async findOne(id: string): Promise<Container> {
    const container = await this.containerRepository.findOne({ where: { id } });
    if (!container) {
      throw new NotFoundException(`Container with ID #${id} not found`);
    }
    return container;
  }

  // 4. Update an existing configuration record defensively
  async update(id: string, updateContainerDto: UpdateContainerDto): Promise<Container> {
    const container = await this.findOne(id);
    const updatedContainer = this.containerRepository.merge(container, updateContainerDto);
    return await this.containerRepository.save(updatedContainer);
  }

  // 5. Safely drop a container spec out of the master system options matrix
  async remove(id: string): Promise<{ deleted: boolean; message: string }> {
    const container = await this.findOne(id);
    await this.containerRepository.remove(container);
    return {
      deleted: true,
      message: `Container profile #${id} successfully wiped from configuration matrix.`,
    };
  }
}