import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { City } from './cities.entity';
import { Schedule } from './schedules.entity';
import { FoodPlace } from './foodPlaces.entity';

@Entity('countries')
export class Country {
  @PrimaryGeneratedColumn()
  id!: number;

  @Index()
  @Column({ length: 100, nullable: true })
  name?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // --- Relations ---
  @OneToMany(() => City, (city) => city.country)
  cities!: City[];

  @OneToMany(() => Schedule, (schedule) => schedule.country)
  schedules!: Schedule[];

  @OneToMany(() => FoodPlace, (foodPlace) => foodPlace.country)
  foodPlaces!: FoodPlace[];
}
