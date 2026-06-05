import { describe, it, expect, vi, beforeEach } from 'vitest';
import { isAuthenticated } from '@/utils/auth';

// Mock localStorage
const mockGetItem = vi.fn();
const localStorageMock: Storage = {
  getItem: mockGetItem,
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('isAuthenticated', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns true when access_token is present in localStorage', () => {
    mockGetItem.mockImplementation((key: string) => {
      if (key === 'access_token') return 'valid-token-12345';
      return null;
    });

    const result = isAuthenticated();

    expect(result).toBe(true);
    expect(localStorageMock.getItem).toHaveBeenCalledWith('access_token');
  });

  it('returns true for any non-empty token string', () => {
    const tokens = [
      'a',
      'bearer-token',
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
      'token with spaces',
      '12345',
    ];

    tokens.forEach((token) => {
      mockGetItem.mockImplementation((key: string) => {
        if (key === 'access_token') return token;
        return null;
      });

      const result = isAuthenticated();

      expect(result).toBe(true);
    });
  });

  it('returns false when access_token is null', () => {
    mockGetItem.mockReturnValue(null);

    const result = isAuthenticated();

    expect(result).toBe(false);
    expect(localStorageMock.getItem).toHaveBeenCalledWith('access_token');
  });

  it('returns false when access_token is undefined', () => {
    mockGetItem.mockReturnValue(undefined);

    const result = isAuthenticated();

    expect(result).toBe(false);
  });

  it('returns false when access_token is an empty string', () => {
    mockGetItem.mockReturnValue('');

    const result = isAuthenticated();

    expect(result).toBe(false);
  });

  it('returns false when localStorage does not have access_token key', () => {
    mockGetItem.mockImplementation((key: string) => {
      if (key === 'access_token') return null;
      if (key === 'refresh_token') return 'some-refresh-token';
      return null;
    });

    const result = isAuthenticated();

    expect(result).toBe(false);
    // Ensure it only checks access_token, not refresh_token
    const calls = mockGetItem.mock.calls;
    const accessTokenCalls = calls.filter((call: string[]) => call[0] === 'access_token');
    expect(accessTokenCalls.length).toBe(1);
  });

  it('only checks for access_token, ignores other stored items', () => {
    mockGetItem.mockImplementation((key: string) => {
      if (key === 'access_token') return 'valid-token';
      return 'other-value';
    });

    const result = isAuthenticated();

    expect(result).toBe(true);
    expect(localStorageMock.getItem).toHaveBeenCalledWith('access_token');
  });
});
