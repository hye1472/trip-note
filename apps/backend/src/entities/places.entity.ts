import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  Index,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PlaceCategory, PlaceType } from '../types/place.type';
import { User } from './users.entity';
import { City } from './cities.entity';
import { Plan } from './plans.entity';
import { PlaceImage } from './placeImages.entity';

@Entity({ name: 'places' })
@Index(['userId', 'cityId'])
export class Place {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', name: 'user_id', nullable: false })
  userId!: number;

  @Column({ type: 'int', name: 'city_id', nullable: false })
  cityId!: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title?: string;

  // html 전체 저장
  @Column({ type: 'text', nullable: true })
  content?: string;

  @Column({ type: 'smallint', default: PlaceCategory.OTHER })
  category!: PlaceCategory;

  @Column({ type: 'boolean', name: 'is_public', default: true })
  isPublic!: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;

  @Column({ type: 'int', name: 'thumbnail_image_id', nullable: true })
  thumbnailImageId?: number;

  @Column({ type: 'smallint', default: PlaceType.PRIVATE })
  type!: PlaceType;

  // 게시 여부 (false = 임시저장)
  @Column({ type: 'boolean', name: 'is_published', default: false })
  isPublished!: boolean;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  // --- Relations ---
  @ManyToOne(() => User, (user) => user.places)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => City, (city) => city.places)
  @JoinColumn({ name: 'city_id' })
  city!: City;

  @OneToMany(() => Plan, (plan) => plan.place)
  plans!: Plan[];

  @OneToMany(() => PlaceImage, (image) => image.place, { cascade: true })
  images!: PlaceImage[];

  @ManyToOne(() => PlaceImage, { nullable: true })
  @JoinColumn({ name: 'thumbnail_image_id' })
  thumbnailImage?: PlaceImage;
}
