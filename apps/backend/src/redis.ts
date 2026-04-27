import Redis from 'ioredis';
import 'dotenv/config';

const redis = new Redis(process.env.REDIS_URL!, {});

redis.on('connect', () => console.log('✅ Redis 연결 성공'));
redis.on('error', (err) => console.error('❌ Redis 에러', err));

export default redis;
