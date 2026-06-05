import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  HttpCode, 
  HttpStatus 
} from '@nestjs/common'; // ◄ Added HttpCode and HttpStatus here
import { JobsService } from './jobs.service';
import { JobsRunnerService } from './jobs_runner.service'; // ◄ Imported JobsRunnerService
import { CreateJobDto } from './dto/create-job.dto';
import { ExecuteJobDto } from './dto/execute-job.dto'; // ◄ Imported ExecuteJobDto
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('jobs')
@Controller('jobs')
export class JobsController {
  // ◄ Injected both JobsService and JobsRunnerService inside the constructor
  constructor(
    private readonly jobsService: JobsService,
    private readonly jobsRunner: JobsRunnerService, 
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new orchestration pipeline job configuration' })
  create(@Body() createJobDto: CreateJobDto) {
    return this.jobsService.create(createJobDto);
  }

  @Get()
  @ApiOperation({ summary: 'Retrieve all job tracking setups' })
  findAll() {
    return this.jobsService.findAll();
  }
  
  @Get(':id/config')
  @ApiOperation({ summary: 'Generate structured config.json for a job' })
  @ApiResponse({ status: 200, description: 'Returns the structured config contract' })
  @ApiResponse({ status: 404, description: 'Job not found' })
  getJobConfig(@Param('id') id: string) {
    return this.jobsService.generateConfig(id);
  }

  /**
   * Triggers the direct checkout-and-scan execution pipeline for a specified branch
   */
  @Post(':id/execute')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Decrypt credentials, clone branch, and execute isolated scanner container' })
  @ApiResponse({ status: 200, description: 'Pipeline execution complete' })
  async runJob(
    @Param('id') jobId: string,
    @Body() executeDto: ExecuteJobDto,
  ) {
    const branchToScan = executeDto.branchName || 'main';
    return await this.jobsRunner.executeJobPipeline(jobId, executeDto.userId, branchToScan);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch single job profile metadata by ID' })
  findOne(@Param('id') id: string) {
    return this.jobsService.findOne(id);
  }
}