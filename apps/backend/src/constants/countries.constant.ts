// ISO 3166-1 numeric 국가 코드
export const COUNTRIES = {
  KOREA: 410,
  JAPAN: 392,
} as const;

export type CountryCode = typeof COUNTRIES[keyof typeof COUNTRIES];
