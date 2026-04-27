import 'reflect-metadata';
import dotenv from 'dotenv';
import path from 'path';
// 모노레포 루트의 .env를 명시적으로 로드
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { DataSource } from 'typeorm';
import { City, Country, FoodPlace, Schedule, User, Place, Plan, PlaceImage } from './entities/index';

const { DB_HOST, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) {
  throw new Error('DB 환경변수가 설정되지 않았습니다!');
}

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: DB_HOST,
  port: Number(process.env.DB_PORT),
  username: DB_USER,
  password: DB_PASSWORD,
  database: DB_NAME,
  synchronize: true,
  logging: true,
  entities: [User, Country, City, FoodPlace, Schedule, Place, Plan, PlaceImage],
  ssl: { rejectUnauthorized: false }, // Supabase용
});
