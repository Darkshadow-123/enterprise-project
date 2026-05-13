# SocialHub Architecture

## Overview
SocialHub is an enterprise-grade social media platform built with microservices architecture. The system is designed for scalability, reliability, and maintainability.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                    Frontend                          │
│              React + TypeScript + Tailwind           │
└─────────────────────┬───────────────────────────────┘
                      │ HTTP/WebSocket
┌─────────────────────▼───────────────────────────────┐
│                   API Gateway                        │
│              Port 4000 | Express + Proxy             │
└──┬──────────┬──────────┬──────────┬─────────────────┘
   │          │          │          │
   ▼          ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐ ┌────────────────┐
│  Auth  │ │  User  │ │  Post  │ │ Notification   │
│ Service│ │ Service│ │ Service│ │ Service        │
│ :4001  │ │ :4002  │ │ :4003  │ │ :4004          │
└───┬────┘ └───┬────┘ └───┬────┘ └───────┬────────┘
    │          │          │              │
    └──────────┴──────────┴──────────────┘
               │
      ┌────────┴────────┐
      │   Message Queue │
      │    (RabbitMQ)   │
      └─────────────────┘
```

## Microservices

### 1. Auth Service (Port 4001)
- User registration and login
- JWT token management (access + refresh tokens)
- Role-based access control (RBAC)
- Password policy enforcement
- Rate limiting and brute-force protection
- Email verification

### 2. User Service (Port 4002)
- User profile management
- Follow/unfollow functionality
- User search with text indexing
- Profile caching with Redis

### 3. Post Service (Port 4003)
- CRUD operations for posts
- Like/unlike functionality
- Comments system
- Feed generation
- Trending hashtags
- Redis caching for feeds

### 4. Notification Service (Port 4004)
- Real-time notifications via WebSocket (Socket.IO)
- Push notification management
- Notification preferences
- Event-driven architecture via RabbitMQ

### 5. API Gateway (Port 4000)
- Central entry point for all services
- Request routing and load balancing
- Authentication verification
- Rate limiting

## Data Flow

### Authentication Flow
1. User submits login/register via frontend
2. Request goes through API Gateway to Auth Service
3. Auth Service validates credentials, generates JWT tokens
4. Tokens returned to frontend, stored in localStorage
5. Subsequent requests include JWT in Authorization header
6. API Gateway and services verify JWT before processing

### Post Creation Flow
1. User creates post via frontend
2. API Gateway routes to Post Service
3. Post Service saves to MongoDB, publishes event to RabbitMQ
4. Notification Service consumes event, sends real-time notification
5. Cache invalidated in Redis

## Database Design

### MongoDB Collections
- **auth.users**: User accounts with hashed passwords
- **auth.refreshtokens**: Refresh token tracking
- **auth.loginattempts**: Brute force protection
- **users.userprofiles**: User profile data
- **users.follows**: Follow relationships
- **posts.posts**: Posts with embedded comments
- **notifications.notifications**: Notification records
- **notifications.notificationpreferences**: User notification settings

## Caching Strategy
- Redis for session data and rate limiting
- Profile caching (5 min TTL)
- Feed caching (2 min TTL)
- Trending hashtags (10 min TTL)
- Post caching (1 min TTL)

## Security
- JWT with short-lived access tokens (15 min)
- Refresh token rotation
- Password hashing with bcrypt (12 rounds)
- Rate limiting per endpoint
- Helmet security headers
- Input validation and sanitization
- MongoDB injection prevention
- CSRF protection
- Account lockout after failed attempts
