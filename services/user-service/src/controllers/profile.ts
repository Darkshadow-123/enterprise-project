import { Response, NextFunction } from 'express';
import { UserProfile } from '../models/UserProfile';
import { Follow } from '../models/Follow';
import { AuthenticatedRequest } from '../types';
import { publishEvent } from '../utils/rabbitmq';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

export async function getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?.userId;

    const cacheKey = `profile:${userId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      const profileData = JSON.parse(cached);
      if (currentUserId) {
        const isFollowing = await Follow.findOne({
          followerId: currentUserId,
          followingId: userId,
        });
        profileData.isFollowing = !!isFollowing;
      }
      res.json({ success: true, data: profileData });
      return;
    }

    const profile = await UserProfile.findOne({ userId });
    if (!profile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    const profileJson = profile.toJSON() as any;

    if (currentUserId) {
      const isFollowing = await Follow.findOne({
        followerId: currentUserId,
        followingId: userId,
      });
      profileJson.isFollowing = !!isFollowing;
    }

    await redis.setex(cacheKey, 300, JSON.stringify(profileJson));

    res.json({ success: true, data: profileJson });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const allowedFields = ['displayName', 'bio', 'website', 'location', 'isPrivate'];
    const updates: Record<string, any> = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const profile = await UserProfile.findOneAndUpdate(
      { userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!profile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    await redis.del(`profile:${userId}`);

    await publishEvent('user.profile.updated', {
      userId,
      updates,
      timestamp: new Date().toISOString(),
    });

    logger.info(`Profile updated: ${userId}`);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { profile },
    });
  } catch (error) {
    next(error);
  }
}

export async function followUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const followerId = req.user?.userId;
    const { userId: followingId } = req.params;

    if (followerId === followingId) {
      res.status(400).json({ success: false, message: 'Cannot follow yourself' });
      return;
    }

    const existingFollow = await Follow.findOne({ followerId, followingId });
    if (existingFollow) {
      res.status(409).json({ success: false, message: 'Already following this user' });
      return;
    }

    await Follow.create({ followerId, followingId });

    await Promise.all([
      UserProfile.findByIdAndUpdate(followerId, { $inc: { followingCount: 1 } }),
      UserProfile.findByIdAndUpdate(followingId, { $inc: { followersCount: 1 } }),
    ]);

    await Promise.all([
      redis.del(`profile:${followerId}`),
      redis.del(`profile:${followingId}`),
      redis.del(`followers:${followingId}`),
      redis.del(`following:${followerId}`),
    ]);

    await publishEvent('user.followed', {
      followerId,
      followingId,
      timestamp: new Date().toISOString(),
    });

    logger.info(`User ${followerId} followed ${followingId}`);

    res.json({ success: true, message: 'Followed successfully' });
  } catch (error) {
    next(error);
  }
}

export async function unfollowUser(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const followerId = req.user?.userId;
    const { userId: followingId } = req.params;

    const follow = await Follow.findOneAndDelete({ followerId, followingId });
    if (!follow) {
      res.status(404).json({ success: false, message: 'Not following this user' });
      return;
    }

    await Promise.all([
      UserProfile.findByIdAndUpdate(followerId, { $inc: { followingCount: -1 } }),
      UserProfile.findByIdAndUpdate(followingId, { $inc: { followersCount: -1 } }),
    ]);

    await Promise.all([
      redis.del(`profile:${followerId}`),
      redis.del(`profile:${followingId}`),
      redis.del(`followers:${followingId}`),
      redis.del(`following:${followerId}`),
    ]);

    await publishEvent('user.unfollowed', {
      followerId,
      followingId,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, message: 'Unfollowed successfully' });
  } catch (error) {
    next(error);
  }
}

export async function getFollowers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const cacheKey = `followers:${userId}:${page}:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const [follows, total] = await Promise.all([
      Follow.find({ followingId: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('followerId'),
      Follow.countDocuments({ followingId: userId }),
    ]);

    const data = {
      followers: follows.map(f => f.followerId),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };

    await redis.setex(cacheKey, 60, JSON.stringify(data));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getFollowing(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const cacheKey = `following:${userId}:${page}:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const [follows, total] = await Promise.all([
      Follow.find({ followerId: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('followingId'),
      Follow.countDocuments({ followerId: userId }),
    ]);

    const data = {
      following: follows.map(f => f.followingId),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };

    await redis.setex(cacheKey, 60, JSON.stringify(data));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function searchUsers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    if (!q || typeof q !== 'string') {
      res.status(400).json({ success: false, message: 'Search query required' });
      return;
    }

    const [profiles, total] = await Promise.all([
      UserProfile.find(
        { $text: { $search: q } },
        { score: { $meta: 'textScore' } }
      )
        .sort({ score: { $meta: 'textScore' } })
        .skip(skip)
        .limit(limit),
      UserProfile.countDocuments({ $text: { $search: q } }),
    ]);

    res.json({
      success: true,
      data: {
        users: profiles,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
}
