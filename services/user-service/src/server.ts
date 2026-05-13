import express from 'express';
import cors from 'cors';
import { config } from './config';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { connectRabbitMQ, consumeEvent } from './utils/rabbitmq';
import { logger } from './utils/logger';
import profileRoutes from './routes/profile';
import { UserProfile } from './models/UserProfile';

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'user-service', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.use('/api/users', profileRoutes);

app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

async function start(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();
    await connectRabbitMQ();

    await consumeEvent('user.profile.events', async (data) => {
      if (data.event === 'user.registered') {
        await UserProfile.create({
          userId: data.userId,
          displayName: data.username,
        });
        logger.info(`Profile created for user: ${data.userId}`);
      }
    });

    app.listen(config.port, () => {
      logger.info(`User service running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start user service:', error);
    process.exit(1);
  }
}

start();

export default app;
