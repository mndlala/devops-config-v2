import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateJobScannerDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', description: 'UUID of the job' })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  jobId!: string;

  @ApiProperty({ example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901', description: 'UUID of the scanner' })
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  scannerId!: string;
}