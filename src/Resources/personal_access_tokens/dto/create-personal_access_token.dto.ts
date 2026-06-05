// src/Resources/personal_access_tokens/dto/create-personal_access_token.dto.ts
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePersonalAccessTokenDto {
  @ApiProperty({ 
    example: 'Musa Core GitHub Deploy Key', 
    description: 'Friendly tracking reference name for this credential assignment' 
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ 
    example: 'github', 
    description: 'Remote version control infrastructure provider host source', 
    enum: ['github', 'gitlab', 'bitbucket'] 
  })
  @IsNotEmpty()
  @IsString()
  provider!: string;

  @ApiProperty({ 
    example: 'ghp_u712398HGJnSADUY12318237192837abcdef', 
    description: 'The raw secret token payload string extracted from your account' 
  })
  @IsNotEmpty()
  @IsString()
  token!: string;

  @ApiProperty({ 
    example: 'c061cf9a-e635-45d7-bbc8-7004c52a59b6', 
    description: 'The identity ID of the engineer who owns this credential block' 
  })
  @IsNotEmpty()
  @IsUUID()
  userId!: string;
}