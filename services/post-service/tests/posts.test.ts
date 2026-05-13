import request from 'supertest';
import app from '../src/server';
import { Post } from '../src/models/Post';

describe('Post Service', () => {
  describe('GET /api/posts/trending', () => {
    it('should return trending hashtags', async () => {
      const res = await request(app).get('/api/posts/trending');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/posts/:postId', () => {
    it('should return 404 for non-existent post', async () => {
      const res = await request(app).get('/api/posts/507f1f77bcf86cd799439011');
      expect(res.status).toBe(404);
    });
  });
});
