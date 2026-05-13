import { Router } from 'express';
import {
  register,
  login,
  refreshToken,
  logout,
  logoutAll,
  getMe,
  changePassword,
  verifyEmail,
} from '../controllers/auth';
import { verifyToken } from '../middleware/auth';
import { authLimiter, validateInput } from '../middleware/security';
import {
  registerValidation,
  loginValidation,
  changePasswordValidation,
} from '../validators/auth';

const router = Router();

router.post('/register', authLimiter, validateInput(registerValidation), register);
router.post('/login', authLimiter, validateInput(loginValidation), login);
router.post('/refresh-token', refreshToken);
router.post('/logout', verifyToken, logout);
router.post('/logout-all', verifyToken, logoutAll);
router.get('/me', verifyToken, getMe);
router.post('/change-password', verifyToken, validateInput(changePasswordValidation), changePassword);
router.post('/verify-email/:token', verifyEmail);

export default router;
