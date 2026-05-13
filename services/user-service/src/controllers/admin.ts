import { Response, NextFunction } from 'express';
import { UserProfile } from '../models/UserProfile';
import { Follow } from '../models/Follow';
import { AuthenticatedRequest } from '../types';

export async function getStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const [totalUsers, totalFollows, activeToday] = await Promise.all([
      UserProfile.countDocuments(),
      Follow.countDocuments(),
      UserProfile.countDocuments({
        updatedAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalFollows,
        activeToday,
        avgFollowersPerUser: totalUsers > 0 ? (totalFollows / totalUsers) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
}
