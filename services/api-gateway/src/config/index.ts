import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  jwt: { secret: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production' },
  services: {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:4001',
    user: process.env.USER_SERVICE_URL || 'http://localhost:4002',
    post: process.env.POST_SERVICE_URL || 'http://localhost:4003',
    notification: process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:4004',
  },
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 200,
  },
};
