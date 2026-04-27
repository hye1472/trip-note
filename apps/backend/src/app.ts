import dotenv from 'dotenv';
import path from 'path';
// 모노레포 루트의 .env를 명시적으로 로드 (cwd = apps/backend)
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import express from 'express';
import { AppDataSource } from './data-source';
import loginRouter from './routes/login.router';
import './redis';
import { authMiddleware } from './middlewares/auth.middleware';
import cityRouter from './routes/city.router';
import countryRouter from './routes/country.router';
import userRouter from './routes/user.router';
import { responseMiddleware } from './middlewares/response.middleware';
import scheduleRouter from './routes/schedule.router';
import placeRouter from './routes/place.router';
import imageRouter from './routes/image.router';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(responseMiddleware);

AppDataSource.initialize()
  .then(() => console.log('✅ DB 연결 성공'))
  .catch((err) => {
    console.error('❌ DB 연결 실패', err);
    process.exit(1);
  });

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/', (_req, res) => {
  res.send('Hello from Render!');
});

// middleware
app.use(authMiddleware);

// router
app.use(loginRouter);
app.use(countryRouter);
app.use(cityRouter);
app.use(userRouter);
app.use(scheduleRouter);
app.use(placeRouter);
app.use(imageRouter);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
