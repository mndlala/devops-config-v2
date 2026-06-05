import { IsNotEmpty, IsString, IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ExecuteJobDto {
  @ApiProperty({ 
    example: 'd3b07384-d113-4c4e-9c8e-cf16e8810234', 
    description: 'UUID of the user triggering the execution pipeline' 
  })
  @IsNotEmpty()
  @IsUUID()
  userId!: string;

  @ApiProperty({ 
    example: 'a4f89210-c224-4b5f-8d9e-fa25e9921156', 
    description: 'UUID of the company this job execution context belongs to' 
  })
  @IsNotEmpty()
  @IsUUID()
  companyId!: string;

  @ApiProperty({ 
    example: 'feature/salesforce-dsl-framework', 
    description: 'The specific target repository branch to clone and scan. Defaults to "main" if not provided.',
    required: false 
  })
  @IsOptional()
  @IsString()
  branchName?: string;
}