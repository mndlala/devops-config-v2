import { IsNotEmpty, IsString, IsUUID, MinLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyTokenMatchDto {
  @ApiProperty({ 
    example: 'c061cf9a-e635-45d7-bbc8-7004c52a59b6', 
    description: 'The identity ID of the engineer requesting the verification check' 
  })
  @IsNotEmpty()
  @IsUUID()
  userId!: string;

  @ApiProperty({ 
    example: 'ghp_u712398HGJnSADUY12318237192837abcdef', 
    description: 'The raw token payload string provided by the user to check against storage' 
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(10, { message: 'Raw token string is too short to be a valid Git credential' })
  rawString!: string;

  @ApiProperty({ 
    example: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', 
    description: 'The target SHA-256 hash reference recorded in the database table to verify against' 
  })
  @IsNotEmpty()
  @IsString()
  // Validates that the target is a standard 64-character SHA-256 hex string
  @Matches(/^[a-fA-F0-9]{64}$/, { message: 'targetHash must be a valid 64-character SHA-256 hex string' })
  targetHash!: string;
}