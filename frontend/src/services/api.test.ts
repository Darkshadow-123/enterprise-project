import api from './api';

describe('API Service', () => {
  it('should have correct base URL', () => {
    expect(api.defaults.baseURL).toBe('/api');
  });

  it('should have JSON content type', () => {
    expect(api.defaults.headers['Content-Type']).toBe('application/json');
  });

  it('should have timeout configured', () => {
    expect(api.defaults.timeout).toBe(15000);
  });
});
