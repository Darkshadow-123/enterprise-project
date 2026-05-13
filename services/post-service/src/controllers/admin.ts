import { Response, NextFunction } from 'express';
import { Post } from '../models/Post';
import { AuthenticatedRequest } from '../types';

export async function getAdminStats(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const [totalPosts, totalComments, totalLikes, postsToday] = await Promise.all([
      Post.countDocuments({ isDeleted: false }),
      Post.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: null, total: { $sum: '$commentsCount' } } }]),
      Post.aggregate([{ $match: { isDeleted: false } }, { $group: { _id: null, total: { $sum: '$likesCount' } } }]),
      Post.countDocuments({ isDeleted: false, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
    ]);

    res.json({
      success: true,
      data: {
        totalPosts,
        totalComments: totalComments[0]?.total || 0,
        totalLikes: totalLikes[0]?.total || 0,
        postsToday,
      },
    });
  } catch (error) {
    next(error);
  }
}
