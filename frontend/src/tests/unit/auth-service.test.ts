// tests/unit/auth-service.test.ts

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { taskApi } from '@/utils/api';

// Mock the global fetch function
vi.stubGlobal('fetch', vi.fn());
const mockedFetch = vi.mocked(fetch, true);

describe('Authentication Service', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
    
    // Mock localStorage
    Storage.prototype.getItem = vi.fn((key: string) => {
      if (key === 'accessToken') return 'mock-access-token';
      if (key === 'refreshToken') return 'mock-refresh-token';
      if (key === 'userId') return 'mock-user-id';
      return null;
    });
  });

  describe('authenticatedFetch', () => {
    it('should include authorization header in requests', async () => {
      mockedFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
        status: 200,
      } as Response);

      await taskApi.getTasks();

      expect(mockedFetch).toHaveBeenCalledWith(
        '/api/v1/users/mock-user-id/tasks',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer mock-access-token',
          }),
        })
      );
    });

    it('should redirect to login on 401 response', async () => {
      // Mock window.location assignment
      Object.defineProperty(window, 'location', {
        value: { href: '' },
        writable: true,
      });

      mockedFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({}),
      } as Response);

      await expect(taskApi.getTasks()).rejects.toThrow();
      expect(window.location.href).toBe('/auth');
    });
  });
});