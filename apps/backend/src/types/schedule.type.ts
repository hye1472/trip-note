import { Country } from './country.type';
import { UserProfile } from './user.type';

export interface Schedule {
  id: number;
  userId: number;
  countryId: number;
  title?: string;
  content?: string;
  startDate: Date | null;
  endDate: Date | null;

  createdAt?: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export type ScheduleItem = Schedule & {
  memberInfos: UserProfile[];
  country: Country;
};
