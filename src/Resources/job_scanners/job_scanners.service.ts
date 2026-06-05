import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JobScanner } from './entities/job_scanner.entity';
import { CreateJobScannerDto } from './dto/create-job_scanner.dto';
import { UpdateJobScannerDto } from './dto/update-job_scanner.dto';

@Injectable()
export class JobScannersService {
  constructor(
    @InjectRepository(JobScanner)
    private readonly junctionRepository: Repository<JobScanner>,
  ) {}

  async create(createJobScannerDto: CreateJobScannerDto): Promise<JobScanner> {
    const linkage = this.junctionRepository.create(createJobScannerDto);
    return await this.junctionRepository.save(linkage);
  }

  async findAll(): Promise<JobScanner[]> {
    return await this.junctionRepository.find();
  }

  async findOne(jobId: string, scannerId: string): Promise<JobScanner> {
  const linkage = await this.junctionRepository.findOne({ where: { jobId, scannerId } });
    if (!linkage) throw new NotFoundException(`JobScanner linkage not found`);
    return linkage;
  }

  async findByJobId(jobId: string): Promise<JobScanner[]> {
    return await this.junctionRepository.find({ where: { jobId } });
  }

  async update(jobId: string, scannerId: string, updateJobScannerDto: UpdateJobScannerDto): Promise<JobScanner> {
    const linkage = await this.findOne(jobId, scannerId);
    const updated = this.junctionRepository.merge(linkage, updateJobScannerDto);
    return await this.junctionRepository.save(updated);
  }

  async remove(jobId: string, scannerId: string): Promise<{ deleted: boolean; message: string }> {
    const linkage = await this.findOne(jobId, scannerId);
    await this.junctionRepository.remove(linkage);
    return {
      deleted: true,
      message: `JobScanner linkage for job #${jobId} / scanner #${scannerId} successfully removed.`,
    };
  }
}