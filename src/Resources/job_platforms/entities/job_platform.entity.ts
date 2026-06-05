import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Job } from '../../jobs/entities/job.entity';
import { Platform } from '../../platforms/entities/platform.entity';

export enum JobPlatformStatus {
  ACTIVE = 'active',
  MIGRATED = 'migrated',
  DEPRECATED = 'deprecated',
  SUSPENDED = 'suspended',
}

@Entity('job_platforms')
export class JobPlatform {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // ── Core relationships ────────────────────────────────────────────────────
  @ManyToOne(() => Job, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'job_id' })
  job!: Job;

  @Column({ type: 'varchar', name: 'job_id' })
  jobId!: string;

  @ManyToOne(() => Platform, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'platform_id' })
  platform!: Platform;

  @Column({ type: 'varchar', name: 'platform_id' })
  platformId!: string;

  // ── Audit / migration tracking ────────────────────────────────────────────
  @Column({ type: 'enum', enum: JobPlatformStatus, default: JobPlatformStatus.ACTIVE })
  status!: JobPlatformStatus;

  // Self-reference: points to the previous platform if this is a migration
  @Column({ type: 'varchar', name: 'migrated_from_platform_id', nullable: true })
  migratedFromPlatformId?: string;

  @Column({ type: 'text', name: 'migration_notes', nullable: true })
  migrationNotes?: string;

  @Column({ type: 'timestamp', name: 'migrated_at', nullable: true })
  migratedAt?: Date;

  // ── Metadata ──────────────────────────────────────────────────────────────
  @Column({ type: 'varchar', length: 255, name: 'assigned_by', nullable: true })
  assignedBy?: string; // username or system

  @CreateDateColumn({ name: 'assigned_at' })
  assignedAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}