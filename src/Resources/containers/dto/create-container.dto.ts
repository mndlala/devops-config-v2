// src/Resources/containers/dto/create-container.dto.ts
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateContainerDto {
  @ApiProperty({ 
    example: 'Salesforce CLI Core Scanner', 
    description: 'Name of the container configuration' 
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({ 
    example: 'salesforce/cli:latest-full', 
    description: 'URL or registry path of the container image' 
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ 
    example: 1024, 
    description: 'Default memory allocation in MB (Minimum 1024MB required for heavy Salesforce scanner execution tasks)' 
  })
  @IsNotEmpty()
  @IsNumber()
  defaultMemory!: number;

  @ApiPropertyOptional({ 
    example: ['pmd:apex', 'eslint:lwc'], 
    description: 'Predefined shortcut tokens for scanner configuration blueprints (e.g. pmd:apex, ufw:ubuntu, linter:alpine)',
    type: [String] 
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requestedScanners?: string[];
}