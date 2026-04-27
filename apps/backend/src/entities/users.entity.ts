import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Schedule } from './schedules.entity';
import { Place } from './places.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ nullable: true })
  password?: string;

  @Column({ length: 30, nullable: true })
  nickname?: string;

  @Column({ length: 50, nullable: true })
  email?: string;

  @Column({ length: 10, nullable: true })
  provider?: string;

  @Column({ name: 'provider_id', length: 255, nullable: true })
  providerId?: string;

  @Column({ type: 'smallint', nullable: true })
  role?: number; // 0: user 1: admin

  @Column({ name: 'birth_date', type: 'date', nullable: true })
  birthDate?: Date;

  @Column({ name: 'profile_image', type: 'varchar', nullable: true })
  profileImage?: string;

  @Column({ type: 'smallint', nullable: true })
  gender?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // --- Relations ---
  @OneToMany(() => Schedule, (schedule) => schedule.user)
  schedules!: Schedule[];

  @OneToMany(() => Place, (place) => place.user)
  places!: Place[];
}
