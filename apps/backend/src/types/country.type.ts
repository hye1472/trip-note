export interface Country {
  id: number;
  name?: string;

  createdAt?: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}
