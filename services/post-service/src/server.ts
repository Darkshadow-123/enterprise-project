import express from 'express';
import cors from 'cors';
import { config } from './config';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { connectRabbitMQ } from './utils/rabbitmq';
import { logger } from './utils/logger';
import postRoutes from './routes/posts';

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'post-service', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.use('/api/posts', postRoutes);

app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

async function start(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();
    await connectRabbitMQ();
    app.listen(config.port, () => {
      logger.info(`Post service running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start post service:', error);
    process.exit(1);
  }
}

start();

export default app;
