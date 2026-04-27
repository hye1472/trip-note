import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Index,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { User } from './users.entity';
import { Country } from './countries.entity';
import { MEMBER_INFO } from '../constants/schedule.constatnt';
import { Plan } from './plans.entity';

@Entity('schedules')
@Index(['userId', 'countryId'])
export class Schedule {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @Column({ name: 'country_id' })
  countryId!: number;

  @Column({ length: 30, nullable: true })
  title?: string;

  @Column({ length: 500, nullable: true })
  content?: string;

  @Column({ name: 'start_date', type: 'timestamptz', nullable: true })
  startDate!: Date | null;

  @Column({ name: 'end_date', type: 'timestamptz', nullable: true })
  endDate!: Date | null;

  @Column({ name: 'member_infos', type: 'json', nullable: true })
  memberInfos?: MEMBER_INFO[] | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date | null;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // --- Relations ---
  @ManyToOne(() => User, (user) => user.schedules)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => Country, (country) => country.schedules)
  @JoinColumn({ name: 'country_id' })
  country!: Country;

  @OneToMany(() => Plan, (plan) => plan.schedule)
  plans?: Plan[];
}
