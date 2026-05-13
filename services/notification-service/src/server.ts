import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import { config } from './config';
import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { connectRabbitMQ, getChannel } from './utils/rabbitmq';
import { initializeSocket, sendNotification } from './socket';
import { logger } from './utils/logger';
import notificationRoutes from './routes/notifications';
import { Notification } from './models/Notification';

const app = express();
const httpServer = createServer(app);

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10kb' }));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

app.get('/api/notifications/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service' });
});

app.use('/api/notifications', notificationRoutes);

app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

async function startConsumers(): Promise<void> {
  const channel = await getChannel();

  await channel.consume('post.events', async (msg) => {
    if (!msg) return;
    try {
      const event = JSON.parse(msg.content.toString());
      const routingKey = msg.fields.routingKey;

      if (routingKey === 'post.liked') {
        await Notification.create({
          userId: event.authorId,
          type: 'like',
          title: 'New Like',
          message: 'Someone liked your post',
          data: { postId: event.postId, actorId: event.userId },
          actorId: event.userId,
          entityId: event.postId,
        });
        sendNotification(event.authorId, { type: 'like', message: 'Someone liked your post' });
      } else if (routingKey === 'post.commented') {
        await Notification.create({
          userId: event.authorId,
          type: 'comment',
          title: 'New Comment',
          message: 'Someone commented on your post',
          data: { postId: event.postId, actorId: event.userId, commentId: event.commentId },
          actorId: event.userId,
          entityId: event.postId,
        });
        sendNotification(event.authorId, { type: 'comment', message: 'Someone commented on your post' });
      }

      channel.ack(msg);
    } catch (error) {
      logger.error('Error processing post event:', error);
      channel.nack(msg, false, true);
    }
  });

  await channel.consume('user.profile.events', async (msg) => {
    if (!msg) return;
    try {
      const event = JSON.parse(msg.content.toString());
      const routingKey = msg.fields.routingKey;

      if (routingKey === 'user.followed') {
        await Notification.create({
          userId: event.followingId,
          type: 'follow',
          title: 'New Follower',
          message: 'Someone started following you',
          data: { followerId: event.followerId },
          actorId: event.followerId,
        });
        sendNotification(event.followingId, { type: 'follow', message: 'You have a new follower' });
      }

      channel.ack(msg);
    } catch (error) {
      logger.error('Error processing user event:', error);
      channel.nack(msg, false, true);
    }
  });
}

async function start(): Promise<void> {
  try {
    await connectDatabase();
    await connectRedis();
    await connectRabbitMQ();

    initializeSocket(httpServer);
    await startConsumers();

    httpServer.listen(config.port, () => {
      logger.info(`Notification service running on port ${config.port}`);
    });
  } catch (error) {
    logger.error('Failed to start notification service:', error);
    process.exit(1);
  }
}

start();

export default app;
