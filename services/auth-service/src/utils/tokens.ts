import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { config } from '../config';
import { TokenPayload, AuthTokens } from '../types';
import { RefreshToken } from '../models/RefreshToken';
import { redis } from '../config/redis';

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry,
    issuer: config.jwt.issuer,
  });
}

export function generateRefreshToken(): string {
  return crypto.randomBytes(40).toString('hex');
}

export async function createAuthTokens(
  payload: TokenPayload,
  userAgent?: string,
  ipAddress?: string
): Promise<AuthTokens> {
  const accessToken = generateAccessToken(payload);
  const refreshTokenValue = generateRefreshToken();

  await RefreshToken.create({
    token: refreshTokenValue,
    userId: payload.userId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    userAgent,
    ipAddress,
  });

  return {
    accessToken,
    refreshToken: refreshTokenValue,
  };
}

export async function refreshAccessToken(
  refreshTokenValue: string,
  userAgent?: string,
  ipAddress?: string
): Promise<AuthTokens> {
  const storedToken = await RefreshToken.findOne({
    token: refreshTokenValue,
    isRevoked: false,
    expiresAt: { $gt: new Date() },
  });

  if (!storedToken) {
    throw new Error('Invalid or expired refresh token');
  }

  const { User } = await import('../models/User');
  const user = await User.findById(storedToken.userId).select('+password');
  if (!user || !user.isActive) {
    throw new Error('User not found or inactive');
  }

  storedToken.isRevoked = true;
  storedToken.revokedAt = new Date();
  await storedToken.save();

  const payload: TokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const newTokens = await createAuthTokens(payload, userAgent, ipAddress);

  return newTokens;
}

export async function revokeRefreshToken(tokenValue: string): Promise<void> {
  await RefreshToken.updateOne(
    { token: tokenValue },
    { isRevoked: true, revokedAt: new Date() }
  );
}

export async function revokeAllUserTokens(userId: string): Promise<void> {
  await RefreshToken.updateMany(
    { userId, isRevoked: false },
    { isRevoked: true, revokedAt: new Date() }
  );
}

export async function blacklistAccessToken(token: string, expiryTime: number): Promise<void> {
  const decoded = jwt.decode(token) as TokenPayload;
  if (decoded && decoded.exp) {
    const ttl = decoded.exp - Math.floor(Date.now() / 1000);
    if (ttl > 0) {
      await redis.set(`blacklist:${token}`, 'true', 'EX', ttl);
    }
  }
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwt.secret) as TokenPayload;
}
