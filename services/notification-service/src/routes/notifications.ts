import { Router } from 'express';
import { verifyToken } from '../middleware/auth';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getPreferences,
  updatePreferences,
  getUnreadCount,
  createNotification,
} from '../controllers/notifications';

const router = Router();

router.use(verifyToken);

router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);
router.post('/mark-all-read', markAllAsRead);
router.post('/:notificationId/read', markAsRead);
router.post('/', createNotification);

export default router;
