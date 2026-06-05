import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Container } from '../Resources/containers/entities/container.entity';
import { Scanner } from '../Resources/scanners/entities/scanner.entity';
import { Job } from '../Resources/jobs/entities/job.entity';
import { JobScanner } from '../Resources/job_scanners/entities/job_scanner.entity';
import { User } from '../Resources/User/entities/user.entity'; // ◄ Verified exact path mapping

@Injectable()
export class DatabaseSeederService implements OnModuleInit {
  constructor(
    @InjectRepository(Container)
    private readonly containerRepo: Repository<Container>,
    
    @InjectRepository(Scanner)
    private readonly scannerRepo: Repository<Scanner>,
    
    @InjectRepository(Job)
    private readonly jobRepo: Repository<Job>,
    
    @InjectRepository(JobScanner)
    private readonly junctionRepo: Repository<JobScanner>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  // Automatically check and seed when the module boots up
  async onModuleInit() {
    await this.runSeed();
  }

  async runSeed() {
    console.log('🌱 Analyzing database initialization status...');

    // 1. Seed User Account independently (Ensures you can always authenticate in Swagger)
    const userCount = await this.userRepo.count();
    if (userCount === 0) {
      console.log('👤 No development user detected. Provisioning profile...');
      const hashedPassword = await bcrypt.hash('dev-secure-password123', 10);
      const defaultUser = this.userRepo.create({
        username: 'musa-dev',
        email: 'musa@devops.local',
        password: hashedPassword,
      });
      await this.userRepo.save(defaultUser);
      console.log('✅ Default dev user provisioned: musa-dev / dev-secure-password123');
    } else {
      console.log('👤 Development user profile already exists. Skipping...');
    }

    // 2. Seed DevOps Infrastructure Metadata independently
    const containerCount = await this.containerRepo.count();
    if (containerCount > 0) {
      console.log('📦 DevOps infrastructure metadata already exists. Skipping...');
      console.log('🚀 Seed phase clean. Runtime matrix fully operational.');
      return;
    }

    console.log('📦 Provisioning core DevOps configuration matrix...');

    // 3. Seed Container (Salesforce CLI Environment)
    const sfContainer = this.containerRepo.create({
      name: 'salesforce-cli-runner',
      imageUrl: 'docker.io/salesforce/cli:latest-full',
      defaultMemory: 2048, // 2GB allocated for heavy Salesforce deployments
    });
    const savedContainer = await this.containerRepo.save(sfContainer);

    // 4. Seed Scanner (PMD Static Analysis targeting Apex rulesets)
    const pmdScanner = this.scannerRepo.create({
      name: 'pmd-apex-analyzer',
      engineType: 'pmd',
      rulesetPath: '/opt/pmd/rulesets/apex/security.xml',
      passThreshold: 75,
      requiredForProd: true,
    });
    const savedScanner = await this.scannerRepo.save(pmdScanner);

    // 5. Seed Job Execution (Tracking a specific Salesforce app code repository)
    const deploymentJob = this.jobRepo.create({
      name: 'production-security-scan-pipeline',
      repositoryUrl: 'https://github.com/musa-za/salesforce-crm-core.git',
      isProductionEnvironment: true,
      container: savedContainer,
    });
    const savedJob = await this.jobRepo.save(deploymentJob);

    // 6. Connect Job and Scanner via the explicit junction entity
    const pipelineAssociation = this.junctionRepo.create({
      jobId: savedJob.id,
      scannerId: savedScanner.id,
      assignedAt: new Date(),
    });
    await this.junctionRepo.save(pipelineAssociation);

    console.log('✅ DevOps infrastructure metadata loaded successfully.');
  }
}