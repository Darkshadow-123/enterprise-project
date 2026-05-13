import request from 'supertest';
import app from '../src/server';
import { UserProfile } from '../src/models/UserProfile';

describe('User Service', () => {
  describe('GET /api/users/search', () => {
    it('should return empty results for no query', async () => {
      const res = await request(app).get('/api/users/search');
      expect(res.status).toBe(400);
    });

    it('should search users', async () => {
      await UserProfile.create({
        userId: new (require('mongoose').Types.ObjectId)(),
        displayName: 'John Doe',
        bio: 'Software developer',
      });

      const res = await request(app).get('/api/users/search?q=John');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/users/:userId', () => {
    it('should return 404 for non-existent user', async () => {
      const res = await request(app).get('/api/users/507f1f77bcf86cd799439011');
      expect(res.status).toBe(404);
    });
  });
});
