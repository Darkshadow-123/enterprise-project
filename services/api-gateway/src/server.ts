import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { connectRedis } from './config/redis';
import { logger } from './utils/logger';
import { globalRateLimiter } from './middleware/rateLimiter';
import routes from './routes';

const app = express();

app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-XSRF-TOKEN'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(globalRateLimiter);

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api-gateway',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      auth: config.services.auth,
      user: config.services.user,
      post: config.services.post,
      notification: config.services.notification,
    },
  });
});

app.use('/api', routes);

app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  logger.error('Gateway error:', err);
  res.status(500).json({ success: false, message: 'Internal gateway error' });
});

async function start(): Promise<void> {
  try {
    await connectRedis();
    app.listen(config.port, () => {
      logger.info(`API Gateway running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start API gateway:', error);
    process.exit(1);
  }
}

start();

export default app;
