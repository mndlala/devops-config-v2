import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobPlatformsService } from './job_platforms.service';
import { JobPlatformsController } from './job_platforms.controller';
import { JobPlatform } from './entities/job_platform.entity';

@Module({
  imports: [TypeOrmModule.forFeature([JobPlatform])],
  controllers: [JobPlatformsController],
  providers: [JobPlatformsService],
  exports: [TypeOrmModule],
})
export class JobPlatformsModule {}