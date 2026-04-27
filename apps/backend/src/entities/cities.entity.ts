import {
  Entity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  PrimaryGeneratedColumn,
  OneToMany,
} from 'typeorm';
import { Country } from './countries.entity';
import { Place } from './places.entity';
import { FoodPlace } from './foodPlaces.entity';

@Entity('cities')
@Index(['countryId', 'name'])
export class City {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'country_id' })
  countryId!: number;

  @Column({ length: 100, nullable: true })
  name?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz', nullable: true })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz', nullable: true })
  deletedAt?: Date | null;

  // 관계 설정
  @ManyToOne(
    () => Country,
    (country) => country.cities,
    //   { onDelete: 'CASCADE' }
  )
  @JoinColumn({ name: 'country_id' })
  country!: Country;

  @OneToMany(() => FoodPlace, (foodPlace) => foodPlace.city)
  foodPlaces!: FoodPlace[];

  @OneToMany(() => Place, (place) => place.city)
  places!: Place[];
}
