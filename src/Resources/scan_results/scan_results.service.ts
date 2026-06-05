import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ScanResult } from './entities/scan_result.entity'; // ◄ Corrected absolute/relative path to its own directory
import { CreateScanResultDto } from './dto/create-scan_result.dto';
import { Job } from '../jobs/entities/job.entity';
import { Scanner } from '../scanners/entities/scanner.entity';
import { ScanStatus } from '../../common/enums';

@Injectable()
export class ScanResultsService {
  constructor(
    @InjectRepository(ScanResult)
    private readonly scanResultRepository: Repository<ScanResult>,

    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,

    @InjectRepository(Scanner)
    private readonly scannerRepository: Repository<Scanner>,
  ) {}

  async create(createScanResultDto: CreateScanResultDto): Promise<ScanResult> {
    const { jobId, scannerId, scoreSummary, rawMetricsPayload } = createScanResultDto;

    // Checkpoint 1: Cross-Resource Validation (Ensure Job exists along with its configuration environment)
    const linkedJob = await this.jobRepository.findOne({
      where: { id: jobId },
      relations: {
        container: true, // ◄ Refactored from ['container'] string array to strict type-safe boolean map
      },
    });
    if (!linkedJob) {
      throw new NotFoundException(`Cross-Resource Error: Target Job with ID "${jobId}" missing.`);
    }

    // Checkpoint 2: Cross-Resource Validation (Ensure Scanner engine parameters are globally registered)
    const linkedScanner = await this.scannerRepository.findOne({
      where: { id: scannerId },
    });
    if (!linkedScanner) {
      throw new NotFoundException(`Cross-Resource Error: Compliance Engine Scanner with ID "${scannerId}" missing.`);
    }

    // Checkpoint 3: Execute Domain Engine Gate Logic
    // Evaluate calculated engine criteria directly against scanner runtime limits
    const passThreshold = linkedScanner.passThreshold ?? 70; // Maps cleanly now that column is on the entity
    const systemStatus = scoreSummary >= passThreshold ? ScanStatus.PASSED : ScanStatus.FAILED;

    // Checkpoint 4: Assert production blocks
    if (systemStatus === ScanStatus.FAILED && linkedScanner.requiredForProd && linkedJob.isProductionEnvironment) {
      // Log structural blocker context or execute notification hooks here if needed
      throw new BadRequestException(`Production Deployment Blocked: Critical compliance gate failed.`);
    }

    // Map verified references down to database entity storage context
    const evaluationRecord = this.scanResultRepository.create({
      job: linkedJob,
      scanner: linkedScanner,
      rawMetricsPayload,
      scoreSummary,
      status: systemStatus,
      evaluatedAt: new Date(),
    });

    return await this.scanResultRepository.save(evaluationRecord);
  }

  async findByJobId(jobId: string): Promise<ScanResult[]> {
    const currentResults = await this.scanResultRepository.find({
      where: { job: { id: jobId } },
      relations: {
        scanner: true, // ◄ Refactored from ['scanner'] string array to boolean map syntax
      },
      order: { evaluatedAt: 'DESC' },
    });
    
    if (!currentResults || currentResults.length === 0) {
      throw new NotFoundException(`No configuration engine scans found matching Job reference: ${jobId}`);
    }
    return currentResults;
  }
}