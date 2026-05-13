import request from 'supertest';
import app from '../src/server';
import { Notification } from '../src/models/Notification';

describe('Notification Service', () => {
  describe('GET /api/notifications/health', () => {
    it('should return health status', async () => {
      const res = await request(app).get('/api/notifications/health');
      expect(res.status).toBe(200);
      expect(res.body.service).toBe('notification-service');
    });
  });
});
