// src/Resources/jobs/dto/create-job.dto.ts
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJobDto {
  @ApiProperty({ 
    example: 'Production Apex Security Scan Pipeline', 
    description: 'Name of the orchestration pipeline configuration' 
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ 
    example: 'https://github.com/org/repo.git', 
    description: 'URL of the remote git source repository to pull and scan' 
  })
  @IsNotEmpty()
  @IsString()
  repositoryUrl!: string;

  @ApiProperty({ 
    example: 'main', 
    description: 'The specific git branch to clone and analyze',
    default: 'main'
  })
  @IsNotEmpty()
  @IsString()
  branch!: string;

  @ApiProperty({ 
    example: 'YOUR_COMPANY_UUID_FROM_STEP_1', 
    description: 'UUID of the core tenant organization this pipeline job belongs to' 
  })
  @IsNotEmpty()
  @IsUUID()
  companyId!: string;

  @ApiProperty({ 
    example: '71cbce88-4f8b-4f25-8a3b-16b4a2621d6d', 
    description: 'UUID of the configured container execution environment recipe' 
  })
  @IsNotEmpty()
  @IsUUID()
  containerId!: string;

  // ◄ NEW: Connects the secure credential layer
  @ApiProperty({ 
    example: '340dc83b-38d3-4555-ae80-ec8e3e1b5c1d', 
    description: 'UUID of the verified and encrypted Git Personal Access Token record' 
  })
  @IsNotEmpty()
  @IsUUID()
  patId!: string;

  // ◄ NEW: Tracks the execution identity context
  @ApiProperty({ 
    example: 'c061cf9a-e635-45d7-bbc8-7004c52a59b6', 
    description: 'UUID of the operator user profile initializing this scanning definition' 
  })
  @IsNotEmpty()
  @IsUUID()
  userId!: string;
}