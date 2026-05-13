import { Router } from 'express';
import { verifyToken, optionalAuth } from '../middleware/auth';
import {
  createPost,
  getPost,
  getUserPosts,
  deletePost,
  likePost,
  unlikePost,
  addComment,
  deleteComment,
  getFeed,
  getTrendingHashtags,
} from '../controllers/posts';

const router = Router();

router.get('/feed', verifyToken, getFeed);
router.get('/trending', getTrendingHashtags);
router.get('/user/:userId', optionalAuth, getUserPosts);
router.get('/:postId', optionalAuth, getPost);
router.post('/', verifyToken, createPost);
router.delete('/:postId', verifyToken, deletePost);
router.post('/:postId/like', verifyToken, likePost);
router.delete('/:postId/like', verifyToken, unlikePost);
router.post('/:postId/comments', verifyToken, addComment);
router.delete('/:postId/comments/:commentId', verifyToken, deleteComment);

export default router;
