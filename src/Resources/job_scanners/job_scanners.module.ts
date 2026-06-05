import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobScannersService } from './job_scanners.service';
import { JobScannersController } from './job_scanners.controller';
import { JobScanner } from './entities/job_scanner.entity';


@Module({
  imports: [TypeOrmModule.forFeature([JobScanner])],
  controllers: [JobScannersController],
  providers: [JobScannersService],
  exports: [TypeOrmModule],
})
export class JobScannersModule {}