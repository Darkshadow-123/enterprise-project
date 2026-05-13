import { Request } from 'express';

export interface TokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export type UserRole = 'user' | 'admin' | 'moderator';

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  displayName?: string;
}

export interface UserDocument {
  _id: string;
  username: string;
  email: string;
  password: string;
  displayName: string;
  role: UserRole;
  isVerified: boolean;
  isActive: boolean;
  lastLogin?: Date;
  passwordChangedAt?: Date;
  refreshTokens: string[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}
