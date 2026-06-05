import { PartialType } from '@nestjs/swagger';
import { CreateJobScannerDto } from './create-job_scanner.dto';

export class UpdateJobScannerDto extends PartialType(CreateJobScannerDto) {}