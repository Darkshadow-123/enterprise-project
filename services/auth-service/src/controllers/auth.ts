import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { LoginAttempt } from '../models/LoginAttempt';
import { AuthenticatedRequest } from '../types';
import {
  createAuthTokens,
  refreshAccessToken,
  revokeRefreshToken,
  revokeAllUserTokens,
  blacklistAccessToken,
} from '../utils/tokens';
import { validatePasswordStrength } from '../utils/passwordPolicy';
import { publishEvent } from '../utils/rabbitmq';
import { redis } from '../config/redis';
import { AuthenticationError, ConflictError } from '../utils/errors';
import { logger } from '../utils/logger';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, email, password, displayName } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      const field = existingUser.email === email ? 'Email' : 'Username';
      throw new ConflictError(`${field} already exists`);
    }

    const strengthResult = validatePasswordStrength(password);
    if (!strengthResult.valid) {
      res.status(400).json({
        success: false,
        message: 'Password does not meet requirements',
        errors: strengthResult.errors,
        score: strengthResult.score,
      });
      return;
    }

    const user = await User.create({
      username,
      email,
      password,
      displayName: displayName || username,
    });

    const tokens = await createAuthTokens(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      req.get('user-agent'),
      req.ip
    );

    await publishEvent('user.registered', {
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      timestamp: new Date().toISOString(),
    });

    logger.info(`User registered: ${user.email}`);

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: user.toJSON(),
        tokens,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip || 'unknown';
    const userAgent = req.get('user-agent');

    const recentAttempts = await LoginAttempt.countDocuments({
      email,
      ipAddress,
      createdAt: { $gt: new Date(Date.now() - 15 * 60 * 1000) },
      success: false,
    });

    if (recentAttempts >= 5) {
      const lockoutMinutes = Math.min(Math.pow(2, recentAttempts - 4), 60);
      await redis.setex(`lockout:${email}`, lockoutMinutes * 60, 'true');

      logger.warn(`Account locked due to failed attempts: ${email}`);

      res.status(429).json({
        success: false,
        message: `Account temporarily locked. Try again in ${lockoutMinutes} minutes.`,
      });
      return;
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      await LoginAttempt.create({ email, ipAddress, userAgent, success: false, failureReason: 'User not found' });

      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Account has been deactivated. Contact support.',
      });
      return;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      await LoginAttempt.create({ email, ipAddress, userAgent, success: false, failureReason: 'Invalid password' });

      res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
      return;
    }

    await LoginAttempt.create({ email, ipAddress, userAgent, success: true });

    user.lastLogin = new Date();
    await user.save();

    const tokens = await createAuthTokens(
      {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      userAgent,
      ipAddress
    );

    await publishEvent('user.login', {
      userId: user._id.toString(),
      email: user.email,
      timestamp: new Date().toISOString(),
    });

    logger.info(`User logged in: ${user.email}`);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        tokens,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: token } = req.body;
    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
      return;
    }

    const tokens = await refreshAccessToken(token, req.get('user-agent'), req.ip);

    res.json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: { tokens },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired refresh token',
    });
  }
}

export async function logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { refreshToken: token } = req.body;
    const authHeader = req.headers.authorization;

    if (token) {
      await revokeRefreshToken(token);
    }

    if (authHeader) {
      const accessToken = authHeader.split(' ')[1];
      await blacklistAccessToken(accessToken, 900);
    }

    if (req.user) {
      await publishEvent('user.logout', {
        userId: req.user.userId,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function logoutAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (req.user) {
      await revokeAllUserTokens(req.user.userId);

      await publishEvent('user.logout_all', {
        userId: req.user.userId,
        timestamp: new Date().toISOString(),
      });
    }

    res.json({
      success: true,
      message: 'Logged out from all devices',
    });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    res.json({
      success: true,
      data: { user: user.toJSON() },
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user?.userId).select('+password');
    if (!user) {
      res.status(404).json({
        success: false,
        message: 'User not found',
      });
      return;
    }

    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
      return;
    }

    const strengthResult = validatePasswordStrength(newPassword);
    if (!strengthResult.valid) {
      res.status(400).json({
        success: false,
        message: 'New password does not meet requirements',
        errors: strengthResult.errors,
      });
      return;
    }

    user.password = newPassword;
    await user.save();

    await revokeAllUserTokens(user._id.toString());

    logger.info(`Password changed for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password changed successfully. Please login again.',
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = req.params;

    const userId = await redis.get(`email_verify:${token}`);
    if (!userId) {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired verification token',
      });
      return;
    }

    await User.findByIdAndUpdate(userId, { isVerified: true });
    await redis.del(`email_verify:${token}`);

    await publishEvent('user.verified', {
      userId,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      message: 'Email verified successfully',
    });
  } catch (error) {
    next(error);
  }
}
