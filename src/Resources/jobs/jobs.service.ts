import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from './entities/job.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { JobScanner } from '../job_scanners/entities/job_scanner.entity';

@Injectable()
export class JobsService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    @InjectRepository(JobScanner)
    private readonly jobScannerRepository: Repository<JobScanner>,
  ) {}

  async create(createJobDto: CreateJobDto & { patId?: string }): Promise<Job> {
    // 1. Instantiate the entity synchronously in memory.
    // Use undefined fallback (?? undefined) instead of null to align with DeepPartial types.
    const newJobInstance = this.jobRepository.create({
      name: createJobDto.name,
      repositoryUrl: createJobDto.repositoryUrl,
      company: { id: createJobDto.companyId },
      container: { id: createJobDto.containerId },
      patId: createJobDto.patId ?? undefined, 
    });

    // 2. Perform the actual async operation using save() on the instantiated object
    return await this.jobRepository.save(newJobInstance);
  }

  async findAll(): Promise<Job[]> {
    return await this.jobRepository.find({
      relations: {
        container: true,
        personalAccessToken: true, // Pulls safe token status logs/metadata for list views
      },
    });
  }

  async findOne(id: string): Promise<Job> {
    const job = await this.jobRepository.findOne({
      where: { id },
      relations: {
        container: true,
        personalAccessToken: true, // Ensures credential context tracking is visible
      },
    });
    if (!job) {
      throw new NotFoundException(`Deployment Job with ID #${id} not found`);
    }
    return job;
  }

  async generateConfig(id: string): Promise<object> {
    const job = await this.jobRepository.findOne({
      where: { id },
      relations: {
        container: true,
        company: true,
        scanners: true,
        personalAccessToken: true, // Loaded to append safe credential configurations
      },
    });

    if (!job) throw new NotFoundException(`Job #${id} not found`);

    return {
      job_id: job.id,
      job_name: job.name,
      repository_url: job.repositoryUrl,
      is_production: job.isProductionEnvironment,
      authentication_spec: job.personalAccessToken ? {
        id: job.personalAccessToken.id,
        name: job.personalAccessToken.name,
        provider: job.personalAccessToken.provider,
        token_hash: job.personalAccessToken.tokenHash,
        last_known_status: job.personalAccessToken.lastStatus,
      } : null,
      container_spec: {
        id: job.container.id,
        name: job.container.name,
        image_url: job.container.imageUrl ?? null,
        default_memory: job.container.defaultMemory,
      },
      scanner_spec: job.scanners.map(scanner => ({
        id: scanner.id,
        name: scanner.name,
        engine_type: scanner.engineType,
        ruleset_path: scanner.rulesetPath ?? null,
      })),
      generated_at: new Date().toISOString(),
    };
  }
}