export interface User {
  _id: string;
  username: string;
  email: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'admin' | 'moderator';
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  bio: string;
  avatar: string;
  coverImage: string;
  website: string;
  location: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isPrivate: boolean;
  isFollowing?: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface Post {
  _id: string;
  authorId: string;
  content: string;
  media: Media[];
  hashtags: string[];
  mentions: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isEdited: boolean;
  visibility: 'public' | 'followers' | 'private';
  createdAt: string;
  updatedAt: string;
}

export interface Media {
  url: string;
  type: 'image' | 'video' | 'gif';
  width?: number;
  height?: number;
}

export interface Comment {
  _id: string;
  userId: string;
  content: string;
  likesCount: number;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow' | 'mention' | 'share' | 'system';
  title: string;
  message: string;
  data?: Record<string, any>;
  actorId?: string;
  entityId?: string;
  isRead: boolean;
  isSeen: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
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

export interface CreatePostInput {
  content: string;
  media?: Media[];
  hashtags?: string[];
  mentions?: string[];
  visibility?: 'public' | 'followers' | 'private';
}
