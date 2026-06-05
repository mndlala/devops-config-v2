import { Entity, PrimaryColumn, CreateDateColumn, ManyToOne, JoinColumn, Column, PrimaryGeneratedColumn } from 'typeorm';
import { Job } from '../../jobs/entities/job.entity'; // ◄ Adjust paths to match your layout
import { Scanner } from '../../scanners/entities/scanner.entity';

@Entity('job_scanners')
export class JobScanner {
    // Composite Primary Key 1: The Job UUID
    @PrimaryColumn({ type: 'varchar', name: 'job_id' })
    jobId!: string;

    // Composite Primary Key 2: The Scanner UUID
    @PrimaryColumn({ type: 'varchar', name: 'scanner_id' })
    scannerId!: string;

    /**
     * RELATIONSHIPS
     */

    @ManyToOne(() => Job, job => job.scanners, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'job_id' })
    job!: Job;

    @ManyToOne(() => Scanner, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'scanner_id' })
    scanner!: Scanner;

    /**
     * DEVOPS METADATA (The advantage of an explicit junction table)
     */

    @CreateDateColumn({ name: 'assigned_at' })
    assignedAt!: Date;

    /**
     * OPTIONAL: convenience fields to match service expectations
     * (prevents TS errors like jobScanner.id / name / engineType)
     */

    @Column({ type: 'varchar', length: 255, nullable: true })
    id?: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    name?: string;

    @Column({ type: 'varchar', length: 100, nullable: true, name: 'engine_type' })
    engineType?: string;

    @Column({ type: 'varchar', length: 500, nullable: true, name: 'ruleset_path' })
    rulesetPath?: string;
}