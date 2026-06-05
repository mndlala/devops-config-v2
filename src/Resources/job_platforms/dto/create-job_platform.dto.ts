import { IsNotEmpty, IsUUID, IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JobPlatformStatus } from '../entities/job_platform.entity';

export class CreateJobPlatformDto {
  @ApiProperty({ example: 'uuid', description: 'Job UUID' })
  @IsNotEmpty()
  @IsUUID()
  jobId!: string;

  @ApiProperty({ example: 'uuid', description: 'Platform UUID' })
  @IsNotEmpty()
  @IsUUID()
  platformId!: string;

  @ApiPropertyOptional({ enum: JobPlatformStatus, default: JobPlatformStatus.ACTIVE })
  @IsOptional()
  @IsEnum(JobPlatformStatus)
  status?: JobPlatformStatus;

  @ApiPropertyOptional({ example: 'uuid of previous platform' })
  @IsOptional()
  @IsUUID()
  migratedFromPlatformId?: string;

  @ApiPropertyOptional({ example: 'Migrated from Salesforce Classic to Salesforce Lightning' })
  @IsOptional()
  @IsString()
  migrationNotes?: string;

  @ApiPropertyOptional({ example: 'john.doe@acme.com' })
  @IsOptional()
  @IsString()
  assignedBy?: string;
}