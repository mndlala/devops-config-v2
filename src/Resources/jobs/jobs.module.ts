import { Module } from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JobsController } from './jobs.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Job } from './entities/job.entity';
import { JobsRunnerService } from './jobs_runner.service'; // ◄ Imported runner service
import { JobScanner } from '../job_scanners/entities/job_scanner.entity';
import { PersonalAccessTokensModule } from '../personal_access_tokens/personal_access_tokens.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Job, JobScanner]),
    PersonalAccessTokensModule,
  ],
  controllers: [JobsController],
  providers: [
    JobsService, 
    JobsRunnerService // ◄ Registered here so NestJS can inject it into JobsController
  ],
  exports: [
    JobsService, 
    JobsRunnerService // ◄ Exported so other modules can share the execution runner
  ],
})
export class JobsModule {}