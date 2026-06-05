import { PartialType } from '@nestjs/mapped-types';
import { CreateJobPlatformDto } from './create-job_platform.dto';

export class UpdateJobPlatformDto extends PartialType(CreateJobPlatformDto) {}
