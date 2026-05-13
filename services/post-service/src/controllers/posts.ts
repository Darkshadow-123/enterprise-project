import { Response, NextFunction } from 'express';
import { Post } from '../models/Post';
import { AuthenticatedRequest } from '../types';
import { publishEvent } from '../utils/rabbitmq';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';

export async function createPost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const authorId = req.user?.userId;
    const { content, media, hashtags, mentions, visibility } = req.body;

    const extractedHashtags = hashtags || content.match(/#\w+/g)?.map(t => t.toLowerCase()) || [];
    const extractedMentions = mentions || content.match(/@\w+/g) || [];

    const post = await Post.create({
      authorId,
      content,
      media: media || [],
      hashtags: extractedHashtags,
      mentions: extractedMentions,
      visibility: visibility || 'public',
    });

    await redis.del(`feed:${authorId}`);
    await redis.del(`posts:${authorId}`);

    await publishEvent('post.created', {
      postId: post._id.toString(),
      authorId,
      content: post.content,
      hashtags: post.hashtags,
      timestamp: new Date().toISOString(),
    });

    logger.info(`Post created by ${authorId}`);

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
}

export async function getPost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId } = req.params;

    const cacheKey = `post:${postId}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const postJson = post.toJSON();
    await redis.setex(cacheKey, 60, JSON.stringify(postJson));

    res.json({ success: true, data: postJson });
  } catch (error) {
    next(error);
  }
}

export async function getUserPosts(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const cacheKey = `posts:${userId}:${page}:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const [posts, total] = await Promise.all([
      Post.find({ authorId: userId, isDeleted: false, visibility: { $ne: 'private' } })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments({ authorId: userId, isDeleted: false, visibility: { $ne: 'private' } }),
    ]);

    const data = {
      posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };

    await redis.setex(cacheKey, 60, JSON.stringify(data));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function deletePost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId } = req.params;
    const userId = req.user?.userId;

    const post = await Post.findOne({ _id: postId, authorId: userId, isDeleted: false });
    if (!post) {
      res.status(404).json({ success: false, message: 'Post not found or unauthorized' });
      return;
    }

    post.isDeleted = true;
    await post.save();

    await redis.del(`post:${postId}`);
    await redis.del(`feed:${userId}`);
    await redis.del(`posts:${userId}`);

    await publishEvent('post.deleted', {
      postId,
      authorId: userId,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
}

export async function likePost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId } = req.params;
    const userId = req.user?.userId;

    const post = await Post.findById(postId);
    if (!post || post.isDeleted) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const alreadyLiked = post.likes.some(id => id.toString() === userId);
    if (alreadyLiked) {
      res.status(409).json({ success: false, message: 'Already liked this post' });
      return;
    }

    post.likes.push(new mongoose.Types.ObjectId(userId));
    post.likesCount = post.likes.length;
    await post.save();

    await redis.del(`post:${postId}`);

    await publishEvent('post.liked', {
      postId,
      userId,
      authorId: post.authorId,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, message: 'Post liked', data: { likesCount: post.likesCount } });
  } catch (error) {
    next(error);
  }
}

import mongoose from 'mongoose';

export async function unlikePost(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId } = req.params;
    const userId = req.user?.userId;

    const post = await Post.findById(postId);
    if (!post || post.isDeleted) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const likeIndex = post.likes.findIndex(id => id.toString() === userId);
    if (likeIndex === -1) {
      res.status(404).json({ success: false, message: 'Not liked yet' });
      return;
    }

    post.likes.splice(likeIndex, 1);
    post.likesCount = post.likes.length;
    await post.save();

    await redis.del(`post:${postId}`);

    res.json({ success: true, message: 'Post unliked', data: { likesCount: post.likesCount } });
  } catch (error) {
    next(error);
  }
}

export async function addComment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId } = req.params;
    const userId = req.user?.userId;
    const { content } = req.body;

    const post = await Post.findById(postId);
    if (!post || post.isDeleted) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const comment = {
      userId: new mongoose.Types.ObjectId(userId),
      content,
      likes: [],
      likesCount: 0,
      replies: [],
      isEdited: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    post.comments.push(comment as any);
    post.commentsCount = post.comments.length;
    await post.save();

    await redis.del(`post:${postId}`);

    await publishEvent('post.commented', {
      postId,
      userId,
      authorId: post.authorId,
      commentId: post.comments[post.comments.length - 1]._id,
      timestamp: new Date().toISOString(),
    });

    res.status(201).json({
      success: true,
      message: 'Comment added',
      data: { comment: post.comments[post.comments.length - 1] },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteComment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { postId, commentId } = req.params;
    const userId = req.user?.userId;

    const post = await Post.findById(postId);
    if (!post || post.isDeleted) {
      res.status(404).json({ success: false, message: 'Post not found' });
      return;
    }

    const commentIndex = post.comments.findIndex(
      c => c._id?.toString() === commentId && c.userId.toString() === userId
    );

    if (commentIndex === -1) {
      res.status(404).json({ success: false, message: 'Comment not found or unauthorized' });
      return;
    }

    post.comments.splice(commentIndex, 1);
    post.commentsCount = post.comments.length;
    await post.save();

    await redis.del(`post:${postId}`);

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
}

export async function getFeed(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user?.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;

    const cacheKey = `feed:${userId}:${page}:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const posts = await Post.find({
      isDeleted: false,
      visibility: 'public',
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments({ isDeleted: false, visibility: 'public' });

    const data = {
      posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };

    await redis.setex(cacheKey, 120, JSON.stringify(data));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getTrendingHashtags(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cacheKey = 'trending:hashtags';
    const cached = await redis.get(cacheKey);
    if (cached) {
      res.json({ success: true, data: JSON.parse(cached) });
      return;
    }

    const hashtags = await Post.aggregate([
      { $match: { isDeleted: false, createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } } },
      { $unwind: '$hashtags' },
      { $group: { _id: '$hashtags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
      { $project: { hashtag: '$_id', count: 1, _id: 0 } },
    ]);

    await redis.setex(cacheKey, 600, JSON.stringify(hashtags));

    res.json({ success: true, data: hashtags });
  } catch (error) {
    next(error);
  }
}
