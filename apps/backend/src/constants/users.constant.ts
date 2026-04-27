export const USER_ROLE = {
  USER: 0,
  ADMIN: 1,
} as const;

export const GENDER = {
  UNKNOWN: 0,
  FEMALE: 1,
  MALE: 2,
} as const;

export type userToken = {
  id: number;
  role: number;
  email?: string;
  nickname?: string;
};

export type userInsertObj = {
  email: string;
  password: string;
  nickname: string;
};
