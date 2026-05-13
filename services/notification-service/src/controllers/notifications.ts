import { Response, NextFunction } from 'express';
import { Notification } from '../models/Notification';
import { NotificationPreference } from '../models/NotificationPreference';
import { AuthenticatedRequest } from '../types';
import { sendNotification } from '../socket';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

export async function getNotifications(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const { unreadOnly } = req.query;

    const filter: any = { userId };
    if (unreadOnly === 'true') {
      filter.isRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const { notificationId } = req.params;

    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }

    res.json({ success: true, data: { notification } });
  } catch (error) {
    next(error);
  }
}

export async function markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;

    await Notification.updateMany({ userId, isRead: false }, { isRead: true });

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
}

export async function getPreferences(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;

    let preferences = await NotificationPreference.findOne({ userId });
    if (!preferences) {
      preferences = await NotificationPreference.create({ userId });
    }

    res.json({ success: true, data: { preferences } });
  } catch (error) {
    next(error);
  }
}

export async function updatePreferences(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const updates = req.body;

    const preferences = await NotificationPreference.findOneAndUpdate(
      { userId },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ success: true, data: { preferences } });
  } catch (error) {
    next(error);
  }
}

export async function getUnreadCount(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;

    const cacheKey = `unread_count:${userId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: { count: parseInt(cached) } });
      return;
    }

    const count = await Notification.countDocuments({ userId, isRead: false });
    await redis.setex(cacheKey, 30, count.toString());

    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
}

export async function createNotification(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, type, title, message, data, actorId, entityId } = req.body;

    const notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
      actorId,
      entityId,
    });

    const preferences = await NotificationPreference.findOne({ userId });
    if (!preferences || (preferences.types as any)[type] !== false) {
      sendNotification(userId, notification.toJSON());
    }

    await redis.del(`unread_count:${userId}`);

    logger.info(`Notification sent to ${userId}: ${type}`);

    res.status(201).json({ success: true, data: { notification } });
  } catch (error) {
    next(error);
  }
}
