import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('scanners')
export class Scanner {
    @PrimaryGeneratedColumn('uuid')
    id!: string; 

    @Column({ type: 'varchar', length: 255 })
    name!: string;

    // e.g., 'trivy', 'sonar-scanner', 'grype', 'checkov'
    @Column({ type: 'varchar', length: 100, name: 'engine_type' })
    engineType!: string;

    // Stores filesystem paths or URI links to configuration rulesets
    @Column({ type: 'varchar', length: 500, name: 'ruleset_path', nullable: true })
    rulesetPath?: string; 

    @Column({ type: 'int', default: 70 })
    passThreshold!: number; // ◄ Resolves Error 2

    @Column({ type: 'boolean', default: false })
    requiredForProd!: boolean; // ◄ Resolves Error 4

    // Standard metadata properties
    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date;
}