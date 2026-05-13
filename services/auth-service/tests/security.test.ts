import request from 'supertest';
import app from '../src/server';
import { validatePasswordStrength, calculatePasswordEntropy } from '../src/utils/passwordPolicy';

describe('Password Policy', () => {
  describe('validatePasswordStrength', () => {
    it('should accept strong passwords', () => {
      const result = validatePasswordStrength('StrongP@ss1');
      expect(result.valid).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(80);
    });

    it('should reject short passwords', () => {
      const result = validatePasswordStrength('Sh0rt!');
      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters long');
    });

    it('should reject passwords without uppercase', () => {
      const result = validatePasswordStrength('lowercase1!');
      expect(result.valid).toBe(false);
    });

    it('should reject passwords without lowercase', () => {
      const result = validatePasswordStrength('UPPERCASE1!');
      expect(result.valid).toBe(false);
    });

    it('should reject passwords without numbers', () => {
      const result = validatePasswordStrength('NoNumbers!');
      expect(result.valid).toBe(false);
    });

    it('should reject passwords without special chars', () => {
      const result = validatePasswordStrength('NoSpecial1');
      expect(result.valid).toBe(false);
    });

    it('should detect common patterns', () => {
      const result = validatePasswordStrength('Password123!');
      expect(result.score).toBeLessThan(80);
    });
  });

  describe('calculatePasswordEntropy', () => {
    it('should calculate higher entropy for complex passwords', () => {
      const weak = calculatePasswordEntropy('abc');
      const strong = calculatePasswordEntropy('Str0ng!P@ss');
      expect(strong).toBeGreaterThan(weak);
    });
  });
});

describe('Security Middleware', () => {
  describe('Rate Limiting', () => {
    it('should have security headers', async () => {
      const res = await request(app).get('/health');
      expect(res.headers['x-frame-options']).toBeDefined();
      expect(res.headers['x-content-type-options']).toBeDefined();
      expect(res.headers['strict-transport-security']).toBeDefined();
    });
  });
});
