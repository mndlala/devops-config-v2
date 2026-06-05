import { PartialType } from '@nestjs/mapped-types';
import { CreatePersonalAccessTokenDto } from './create-personal_access_token.dto';

export class UpdatePersonalAccessTokenDto extends PartialType(CreatePersonalAccessTokenDto) {}
