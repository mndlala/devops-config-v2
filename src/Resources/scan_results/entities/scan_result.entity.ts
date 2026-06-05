import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Job } from '../../jobs/entities/job.entity';
import { Scanner } from '../../scanners/entities/scanner.entity';

@Entity('scan_results')
export class ScanResult { // ◄ MUST be exactly 'ScanResult' singular
  @ApiProperty({ example: '85e2528c-4f11-477c-bc78-f3b1404beab2' })
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ApiProperty({
    type: 'object',
    additionalProperties: true,
    example: { violations: [], criticalCount: 0 },
    description: 'Raw structural payload output from scanner engine output',
  })
  @Column({ type: 'jsonb' })
  rawMetricsPayload!: any;

  @ApiProperty({ example: 85.5 })
  @Column({ type: 'float' })
  scoreSummary!: number;

  @ApiProperty({ example: 'PASSED' })
  @Column()
  status!: string;

  @ApiProperty({ example: '2026-06-02T12:00:00.000Z' })
  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  evaluatedAt!: Date;

  @ManyToOne(() => Job, { onDelete: 'CASCADE' })
  job!: Job;

  @ManyToOne(() => Scanner, { onDelete: 'CASCADE' })
  scanner!: Scanner;
}