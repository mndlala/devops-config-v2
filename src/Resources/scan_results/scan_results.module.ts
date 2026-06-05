import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScanResultsService } from './scan_results.service';
import { ScanResultsController } from './scan_results.controller';
import { ScanResult } from './entities/scan_result.entity';
import { Job } from '../jobs/entities/job.entity';
import { Scanner } from '../scanners/entities/scanner.entity';

@Module({
  imports: [
    // Register entities for feature-level repository injection
    TypeOrmModule.forFeature([ScanResult, Job, Scanner]),
  ],
  controllers: [ScanResultsController],
  providers: [ScanResultsService],
  exports: [ScanResultsService], // Exported in case other modules need access to compliance execution metrics
})
export class ScanResultsModule {}