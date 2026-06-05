import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobPlatform, JobPlatformStatus } from './entities/job_platform.entity';
import { CreateJobPlatformDto } from './dto/create-job_platform.dto';

@Injectable()
export class JobPlatformsService {
  constructor(
    @InjectRepository(JobPlatform)
    private readonly jobPlatformRepository: Repository<JobPlatform>,
  ) {}

  async create(createJobPlatformDto: CreateJobPlatformDto): Promise<JobPlatform> {
    const jobPlatform = this.jobPlatformRepository.create(createJobPlatformDto);
    return await this.jobPlatformRepository.save(jobPlatform);
  }

  async findAll(): Promise<JobPlatform[]> {
    return await this.jobPlatformRepository.find({
      relations: { job: true, platform: true },
    });
  }

  async findByJobId(jobId: string): Promise<JobPlatform[]> {
    return await this.jobPlatformRepository.find({
      where: { jobId },
      relations: { platform: true },
      order: { assignedAt: 'ASC' },
    });
  }

  async findOne(id: string): Promise<JobPlatform> {
    const jp = await this.jobPlatformRepository.findOne({
      where: { id },
      relations: { job: true, platform: true },
    });
    if (!jp) throw new NotFoundException(`JobPlatform #${id} not found`);
    return jp;
  }

  // Migrate a job from one platform to another — preserves history
  async migrate(id: string, newPlatformId: string, notes?: string): Promise<JobPlatform> {
    const existing = await this.findOne(id);

    // Mark old record as migrated
    existing.status = JobPlatformStatus.MIGRATED;
    existing.migratedAt = new Date();
    await this.jobPlatformRepository.save(existing);

    // Create new active record pointing back to old platform
    const newJobPlatform = this.jobPlatformRepository.create({
      jobId: existing.jobId,
      platformId: newPlatformId,
      status: JobPlatformStatus.ACTIVE,
      migratedFromPlatformId: existing.platformId,
      migrationNotes: notes,
      assignedBy: existing.assignedBy,
    });

    return await this.jobPlatformRepository.save(newJobPlatform);
  }

  // Full audit history for a job across all platforms
  async getAuditHistory(jobId: string): Promise<JobPlatform[]> {
    return await this.jobPlatformRepository.find({
      where: { jobId },
      relations: { platform: true },
      order: { assignedAt: 'ASC' }, // chronological — full history
    });
  }
}