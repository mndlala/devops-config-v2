import { IsNotEmpty, IsString, IsEmail, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CompanySize } from '../entities/company.entity';

export class CreateCompanyDto {
  @ApiProperty({ example: 'Acme Corp', description: 'Company name' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ example: 'acme.com', description: 'Company domain' })
  @IsNotEmpty()
  @IsString()
  domain!: string;

  @ApiPropertyOptional({ example: 'FinTech' })
  @IsOptional()
  @IsString()
  industry?: string;

  @ApiPropertyOptional({ enum: CompanySize, example: CompanySize.ENTERPRISE })
  @IsOptional()
  @IsEnum(CompanySize)
  companySize?: CompanySize;

  @ApiPropertyOptional({ example: 'security@acme.com' })
  @IsOptional()
  @IsEmail()
  contactEmail?: string;
}