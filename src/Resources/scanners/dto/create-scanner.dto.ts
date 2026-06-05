import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateScannerDto {
  @ApiProperty({ example: 'OWASP Dependency Scanner', description: 'Name of the scanner' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'SAST', description: 'Type of scanning engine (e.g. SAST, DAST, SCA)' })
  @IsNotEmpty()
  @IsString()
  engineType!: string;

  @ApiProperty({ example: '/rulesets/owasp-top10.yaml', description: 'Path to the ruleset configuration file' })
  @IsNotEmpty()
  @IsString()
  rulesetPath!: string;
}