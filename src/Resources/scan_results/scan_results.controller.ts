import { Controller, Post, Body, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ScanResultsService } from './scan_results.service';
import { CreateScanResultDto } from './dto/create-scan_result.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Compliance Execution Engine / Scan Results')
@ApiBearerAuth('JWT-auth') // Ties directly to security identifier configured in main.ts
@UseGuards(JwtAuthGuard)     // Restricts resource completely behind verification tokens
@Controller('scan-results')
export class ScanResultsController {
  constructor(private readonly scanResultsService: ScanResultsService) {}

  @Post()
  @ApiOperation({ summary: 'Ingest and evaluate a single point-in-time configuration scanning metrics matrix' })
  @ApiResponse({ status: 201, description: 'Metrics systematically mapped and verified against infrastructure baselines.' })
  @ApiResponse({ status: 400, description: 'Invalid schema structural definition payload or validation failed.' })
  @ApiResponse({ status: 404, description: 'Target dependent infrastructure entity maps could not be found.' })
  create(@Body() createScanResultDto: CreateScanResultDto) {
    return this.scanResultsService.create(createScanResultDto);
  }

  @Get('job/:jobId')
  @ApiOperation({ summary: 'Fetch execution trace logs for an individual system deployment tracker job' })
  @ApiResponse({ status: 200, description: 'Returns trace arrays matched by primary resource identity criteria.' })
  findByJob(@Param('jobId') jobId: string) {
    return this.scanResultsService.findByJobId(jobId);
  }
}