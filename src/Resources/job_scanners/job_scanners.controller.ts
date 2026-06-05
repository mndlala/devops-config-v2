import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { JobScannersService } from './job_scanners.service';
import { CreateJobScannerDto } from './dto/create-job_scanner.dto';
import { UpdateJobScannerDto } from './dto/update-job_scanner.dto';

@Controller('job-scanners')
export class JobScannersController {
  constructor(private readonly jobScannersService: JobScannersService) {}

  @Post()
  create(@Body() createJobScannerDto: CreateJobScannerDto) {
    return this.jobScannersService.create(createJobScannerDto);
  }

  @Get()
  findAll() {
    return this.jobScannersService.findAll();
  }

  @Get(':jobId/:scannerId')
  findOne(@Param('jobId') jobId: string, @Param('scannerId') scannerId: string) {
    return this.jobScannersService.findOne(jobId, scannerId);
  }

  @Patch(':jobId/:scannerId')
  update(
    @Param('jobId') jobId: string,
    @Param('scannerId') scannerId: string,
    @Body() updateJobScannerDto: UpdateJobScannerDto,
  ) {
    return this.jobScannersService.update(jobId, scannerId, updateJobScannerDto);
  }

  @Delete(':jobId/:scannerId')
  remove(@Param('jobId') jobId: string, @Param('scannerId') scannerId: string) {
    return this.jobScannersService.remove(jobId, scannerId);
  }
}
