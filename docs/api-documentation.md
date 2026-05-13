# SocialHub API Documentation

## Base URL
- Development: `http://localhost:4000/api`
- Production: `https://api.socialhub.com/api`

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Token Management
- Access Token: 15-minute expiry
- Refresh Token: 7-day expiry
- Tokens are rotated on refresh

---

## Auth Service

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "StrongP@ss1",
  "displayName": "John Doe"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": { ... },
    "tokens": {
      "accessToken": "eyJ...",
      "refreshToken": "abc..."
    }
  }
}
```

### POST /auth/login
Authenticate with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "StrongP@ss1"
}
```

### POST /auth/refresh-token
Refresh expired access token.

**Request Body:**
```json
{
  "refreshToken": "abc..."
}
```

### POST /auth/logout
Revoke refresh token and blacklist access token.

**Headers:** Authorization: Bearer <token>
**Request Body:**
```json
{
  "refreshToken": "abc..."
}
```

### POST /auth/logout-all
Logout from all devices.

### GET /auth/me
Get current user profile.

### POST /auth/change-password
Change user password.

---

## User Service

### GET /users/search?q=query&page=1
Search users by display name or bio.

### GET /users/:userId
Get user profile (cached).

### PUT /users/me
Update own profile.

### POST /users/:userId/follow
Follow a user.

### DELETE /users/:userId/follow
Unfollow a user.

### GET /users/:userId/followers?page=1
Get user's followers.

### GET /users/:userId/following?page=1
Get users the user is following.

---

## Post Service

### GET /posts/feed?page=1
Get timeline feed (authenticated).

### GET /posts/trending
Get trending hashtags.

### GET /posts/user/:userId?page=1
Get user's posts.

### GET /posts/:postId
Get single post.

### POST /posts
Create a new post.

**Request Body:**
```json
{
  "content": "Hello world! #firstpost",
  "media": [],
  "visibility": "public"
}
```

### DELETE /posts/:postId
Delete own post.

### POST /posts/:postId/like
Like a post.

### DELETE /posts/:postId/like
Unlike a post.

### POST /posts/:postId/comments
Add a comment.

### DELETE /posts/:postId/comments/:commentId
Delete own comment.

---

## Notification Service

### GET /notifications?page=1&unreadOnly=true
Get user notifications.

### GET /notifications/unread-count
Get unread notification count.

### GET /notifications/preferences
Get notification preferences.

### PUT /notifications/preferences
Update notification preferences.

### POST /notifications/mark-all-read
Mark all notifications as read.

### POST /notifications/:notificationId/read
Mark single notification as read.

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token required"
}
```

### 429 Rate Limited
```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

## WebSocket Events

### Connection
```javascript
const socket = io('/', {
  auth: { token: 'eyJ...' }
});
```

### Server Events
- `notification`: New notification received
- `user:online`: User came online
- `user:offline`: User went offline

### Client Events
- `subscribe`: Join a room
- `unsubscribe`: Leave a room
- `mark_read`: Mark notification as read
- `mark_all_read`: Mark all as read
