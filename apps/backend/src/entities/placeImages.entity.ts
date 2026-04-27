import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Place } from './places.entity';

@Entity('place_images')
@Index(['placeId'])
export class PlaceImage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int', name: 'place_id', nullable: false })
  placeId!: number;

  @Column({ type: 'varchar', length: 500, name: 's3_key', nullable: false })
  s3Key!: string;

  @Column({ type: 'varchar', length: 255, name: 'original_filename', nullable: false })
  originalFilename!: string;

  @Column({ type: 'int', name: 'file_size', nullable: true })
  fileSize?: number;

  @Column({ type: 'varchar', length: 50, name: 'mime_type', nullable: true })
  mimeType?: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  // --- Relations ---
  @ManyToOne(() => Place, (place) => place.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'place_id' })
  place!: Place;

  @OneToMany(() => Place, (place) => place.thumbnailImage)
  thumbnailForPlaces!: Place[];
}
