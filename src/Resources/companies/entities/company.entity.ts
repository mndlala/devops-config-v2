import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Job } from '../../jobs/entities/job.entity';

export enum CompanySize {
  STARTUP = 'startup',
  SME = 'sme',
  ENTERPRISE = 'enterprise',
}

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  domain!: string; // e.g. acme.com

  @Column({ type: 'varchar', length: 100, name: 'industry', nullable: true })
  industry?: string; // e.g. FinTech, HealthTech, Retail

  @Column({ type: 'enum', enum: CompanySize, name: 'company_size', nullable: true })
  companySize?: CompanySize;

  @Column({ type: 'varchar', length: 255, name: 'contact_email', nullable: true })
  contactEmail?: string;

  // Soft delete — never hard delete for audit trail
  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @OneToMany(() => Job, job => job.company)
  jobs!: Job[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}