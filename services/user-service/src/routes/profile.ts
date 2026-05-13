import { Router } from 'express';
import { verifyToken, optionalAuth } from '../middleware/auth';
import {
  getProfile,
  updateProfile,
  followUser,
  unfollowUser,
  getFollowers,
  getFollowing,
  searchUsers,
} from '../controllers/profile';

const router = Router();

router.get('/search', searchUsers);
router.get('/:userId', optionalAuth, getProfile);
router.put('/me', verifyToken, updateProfile);
router.post('/:userId/follow', verifyToken, followUser);
router.delete('/:userId/follow', verifyToken, unfollowUser);
router.get('/:userId/followers', getFollowers);
router.get('/:userId/following', getFollowing);

export default router;
