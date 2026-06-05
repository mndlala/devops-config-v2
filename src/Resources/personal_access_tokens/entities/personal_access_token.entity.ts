import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn, 
  ManyToOne, 
  OneToMany,
  JoinColumn 
} from 'typeorm';
import { User } from '../../User/entities/user.entity';
import { Job } from '../../jobs/entities/job.entity';

export enum TokenStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  BLOCKED = 'BLOCKED',
  BAD_CREDENTIALS = 'BAD_CREDENTIALS',
  UNKNOWN = 'UNKNOWN'
}

@Entity('personal_access_tokens')
export class PersonalAccessToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name!: string;

  @Column({ type: 'varchar', length: 100, default: 'github' })
  provider!: string;

  @Column({ name: 'encrypted_token', type: 'text' })
  encryptedToken!: string;

  @Column({ name: 'iv', type: 'varchar', length: 255 })
  iv!: string;

  @Column({ name: 'auth_tag', type: 'varchar', length: 255 })
  authTag!: string;

  @Column({ name: 'token_hash', type: 'varchar', length: 64, unique: true })
  tokenHash!: string;

  @Column({
    name: 'last_status',
    type: 'enum',
    enum: TokenStatus,
    default: TokenStatus.UNKNOWN,
  })
  lastStatus!: TokenStatus;

  @Column({ name: 'last_used_at', type: 'timestamp with time zone', nullable: true })
  lastUsedAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @OneToMany(() => Job, (job) => job.personalAccessToken)
  jobs!: Job[];
}