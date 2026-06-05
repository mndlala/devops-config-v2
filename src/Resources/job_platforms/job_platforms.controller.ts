import { Controller, Get, Post, Body, Param, Patch } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { JobPlatformsService } from './job_platforms.service';
import { CreateJobPlatformDto } from './dto/create-job_platform.dto';

@ApiTags('job-platforms')
@Controller('job-platforms')
export class JobPlatformsController {
  constructor(private readonly jobPlatformsService: JobPlatformsService) {}

  @Post()
  @ApiOperation({ summary: 'Assign a platform to a job' })
  create(@Body() createJobPlatformDto: CreateJobPlatformDto) {
    return this.jobPlatformsService.create(createJobPlatformDto);
  }

  @Get()
  @ApiOperation({ summary: 'List all job-platform assignments' })
  findAll() {
    return this.jobPlatformsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a job-platform assignment by ID' })
  findOne(@Param('id') id: string) {
    return this.jobPlatformsService.findOne(id);
  }

  @Get('job/:jobId')
  @ApiOperation({ summary: 'Get all platforms assigned to a job' })
  findByJobId(@Param('jobId') jobId: string) {
    return this.jobPlatformsService.findByJobId(jobId);
  }

  @Get('job/:jobId/audit')
  @ApiOperation({ summary: 'Full platform audit history for a job' })
  getAuditHistory(@Param('jobId') jobId: string) {
    return this.jobPlatformsService.getAuditHistory(jobId);
  }

  @Patch(':id/migrate')
  @ApiOperation({ summary: 'Migrate a job to a new platform — preserves history' })
  migrate(
    @Param('id') id: string,
    @Body() body: { newPlatformId: string; notes?: string },
  ) {
    return this.jobPlatformsService.migrate(id, body.newPlatformId, body.notes);
  }
}