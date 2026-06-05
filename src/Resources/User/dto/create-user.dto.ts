import { IsEmail, IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'musa-dev', description: 'Unique login credential handle name' })
  @IsNotEmpty()
  @IsString()
  username!: string;

  @ApiProperty({ example: 'musa@klever-arch.io', description: 'Corporate security contact mailbox' })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'dev-secure-password123', description: 'Account access password', minLength: 6 })
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ example: 'PASTE_YOUR_COMPANY_UUID_HERE', description: 'The parent tenant organization ID captured from Step 1' })
  @IsNotEmpty()
  @IsUUID()
  companyId!: string;
}