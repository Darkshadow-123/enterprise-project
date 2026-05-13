import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { config } from '../config';
import { verifyToken } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimiter';

const router = express.Router();

router.use(
  '/auth',
  authRateLimiter,
  createProxyMiddleware({
    target: config.services.auth,
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/api/auth' },
    on: {
      error(err, req, res) {
        (res as any).status(502).json({
          success: false,
          message: 'Auth service unavailable',
        });
      },
    },
  })
);

router.use(
  '/users',
  createProxyMiddleware({
    target: config.services.user,
    changeOrigin: true,
    pathRewrite: { '^/api/users': '/api/users' },
    on: {
      error(err, req, res) {
        (res as any).status(502).json({
          success: false,
          message: 'User service unavailable',
        });
      },
    },
  })
);

router.use(
  '/posts',
  createProxyMiddleware({
    target: config.services.post,
    changeOrigin: true,
    pathRewrite: { '^/api/posts': '/api/posts' },
    on: {
      error(err, req, res) {
        (res as any).status(502).json({
          success: false,
          message: 'Post service unavailable',
        });
      },
    },
  })
);

router.use(
  '/notifications',
  verifyToken,
  createProxyMiddleware({
    target: config.services.notification,
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '/api/notifications' },
    on: {
      error(err, req, res) {
        (res as any).status(502).json({
          success: false,
          message: 'Notification service unavailable',
        });
      },
    },
  })
);

export default router;
