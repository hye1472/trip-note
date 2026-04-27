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
} from 'typeorm';
import { Schedule } from './schedules.entity';
import { Place } from './places.entity';

@Entity('plans')
@Index(['scheduleId', 'placeId'])
export class Plan {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'schedule_id' })
  scheduleId!: number;

  @Column({ name: 'place_id' })
  placeId!: number;

  @Column({ length: 500, nullable: true })
  memo?: string;

  @Column({ type: 'date', nullable: true })
  date!: Date | null;

  @Column({ type: 'time', nullable: true })
  time!: string | null;

  @Column({ type: 'int', nullable: true })
  priority?: number;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt?: Date | null;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // --- Relations ---
  @ManyToOne(() => Schedule, (schedule) => schedule.plans)
  schedule!: Schedule;

  @ManyToOne(() => Place, (place) => place.plans)
  place!: Place;
}
