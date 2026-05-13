import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { config } from '../config';
import { logger } from '../utils/logger';
import { redis } from '../config/redis';

let io: Server;

const userSockets = new Map<string, Set<string>>();

export function initializeSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: ['http://localhost:3000', 'http://localhost:3001'],
      credentials: true,
    },
    pingInterval: 10000,
    pingTimeout: 5000,
    transports: ['websocket', 'polling'],
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token as string, config.jwt.secret) as any;
      (socket as any).userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    const userId = (socket as any).userId;
    logger.info(`Socket connected: user ${userId}`);

    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId)!.add(socket.id);

    await redis.sadd(`online_users`, userId);

    socket.join(`user:${userId}`);

    io.emit('user:online', { userId });

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: user ${userId}`);

      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
          await redis.srem(`online_users`, userId);
          io.emit('user:offline', { userId });
        }
      }
    });

    socket.on('subscribe', (entityId: string) => {
      socket.join(`entity:${entityId}`);
    });

    socket.on('unsubscribe', (entityId: string) => {
      socket.leave(`entity:${entityId}`);
    });

    socket.on('mark_read', async (notificationId: string) => {
      const { Notification } = await import('../models/Notification');
      await Notification.findOneAndUpdate(
        { _id: notificationId, userId },
        { isRead: true }
      );
    });

    socket.on('mark_all_read', async () => {
      const { Notification } = await import('../models/Notification');
      await Notification.updateMany(
        { userId, isRead: false },
        { isRead: true }
      );
    });
  });

  return io;
}

export function sendNotification(userId: string, notification: any): void {
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
}

export function sendEvent(event: string, data: any): void {
  if (io) {
    io.emit(event, data);
  }
}

export function getIO(): Server {
  if (!io) throw new Error('Socket.IO not initialized');
  return io;
}
