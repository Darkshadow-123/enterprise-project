import { Request } from 'express';

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'user' | 'admin' | 'moderator';
}

export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}
