import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Container } from '../../containers/entities/container.entity'; 
import { Company } from '../../companies/entities/company.entity';
import { JobScanner } from '../../job_scanners/entities/job_scanner.entity';
import { PersonalAccessToken } from '../../personal_access_tokens/entities/personal_access_token.entity';

@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 500, name: 'repository_url' })
  repositoryUrl!: string;

  @Column({ type: 'boolean', default: false })
  isProductionEnvironment!: boolean;

  /**
   * DATABASE RELATIONSHIPS
   */

  // 1. Container relationship
  @ManyToOne(() => Container, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'container_id' })
  container!: Container;

  // 2. Company relationship
  @ManyToOne(() => Company, company => company.jobs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company!: Company;

  // 3. Scanners relationship
  @OneToMany(() => JobScanner, scanner => scanner.job)
  scanners!: JobScanner[];

  // 4. Personal Access Token Relationship (Unified and consolidated here)
  @ManyToOne(() => PersonalAccessToken, (pat) => pat.jobs, { 
    nullable: true, 
    onDelete: 'SET NULL' 
  })
  @JoinColumn({ name: 'pat_id' })
  personalAccessToken!: PersonalAccessToken;

  @Column({ name: 'pat_id', type: 'uuid', nullable: true })
  patId!: string;

  /**
   * METADATA
   */
  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}