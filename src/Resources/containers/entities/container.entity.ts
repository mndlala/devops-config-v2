import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('containers')
export class Container {
   @PrimaryGeneratedColumn('uuid')
    id!: string; // ◄ Added '!' here

    @Column({ type: 'varchar', length: 255 })
    name!: string; // ◄ Added '!' here

    @Column({ type: 'text', name: 'image_url', nullable: true })
    imageUrl?: string; // ◄ Used '?' because it's nullable

    @Column({ type: 'int', name: 'default_memory', default: 512 })
    defaultMemory!: number; // ◄ Added '!' here

    @Column({ type: 'varchar', length: 50, default: 'PENDING' })
    status!: 'PENDING' | 'COMPLETED' | 'FAILED';

    @Column({ name: 'error_log', type: 'text', nullable: true })
    errorLog?: string;

    @CreateDateColumn({ name: 'created_at' })
    createdAt!: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt!: Date;
}