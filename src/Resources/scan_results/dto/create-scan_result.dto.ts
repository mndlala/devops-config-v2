import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUUID, IsNumber, IsJSON } from 'class-validator';

export class CreateScanResultDto {
  @ApiProperty({ example: '85e2528c-4f11-477c-bc78-f3b1404beab2' })
  @IsNotEmpty()
  @IsUUID()
  jobId!: string;

  @ApiProperty({ example: '3ca593df-8182-4217-91a0-ba163ea1b65e' })
  @IsNotEmpty()
  @IsUUID()
  scannerId!: string;

  @ApiProperty({ example: 85.5 })
  @IsNotEmpty()
  @IsNumber()
  scoreSummary!: number;

  @ApiProperty({ 
    type: 'object', 
    additionalProperties: true, 
    example: { violations: [], criticalCount: 0 } 
  })
  @IsNotEmpty()
  @IsJSON()
  rawMetricsPayload!: string;
}