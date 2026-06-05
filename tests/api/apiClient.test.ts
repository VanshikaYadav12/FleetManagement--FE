import { beforeEach, describe, expect, it, vi } from 'vitest';

const localStorageMock: Storage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', { value: localStorageMock });
Object.defineProperty(window, 'location', {
  value: { href: '' },
  writable: true,
});

let requestInterceptorCallback: ((config: { headers: Record<string, string> }) => { headers: Record<string, string> }) | null = null;
let requestErrorInterceptor: ((error: unknown) => Promise<never>) | null = null;
let responseInterceptorCallback: ((response: unknown) => unknown) | null = null;
let responseErrorInterceptor: ((error: {
  response?: { status?: number; data?: unknown };
  config?: { headers?: Record<string, string>; _retry?: boolean };
  message?: string;
}) => Promise<unknown>) | null = null;
let mockedApiClient: ((config: unknown) => Promise<unknown>) & {
  defaults: unknown;
  interceptors: {
    request: { use: ReturnType<typeof vi.fn> };
    response: { use: ReturnType<typeof vi.fn> };
  };
};

vi.mock('axios', () => ({
  default: {
    create: vi.fn((config: unknown) => {
      mockedApiClient = Object.assign(
        vi.fn(() => Promise.resolve({ data: { retried: true } })),
        {
          defaults: config,
          interceptors: {
            request: {
              use: vi.fn((success, failure) => {
                requestInterceptorCallback = success;
                requestErrorInterceptor = failure;
              }),
            },
            response: {
              use: vi.fn((success, failure) => {
                responseInterceptorCallback = success;
                responseErrorInterceptor = failure;
              }),
            },
          },
        },
      );

      return mockedApiClient;
    }),
    post: vi.fn(),
  },
}));

describe('apiClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    window.location.href = '';
    requestInterceptorCallback = null;
    requestErrorInterceptor = null;
    responseInterceptorCallback = null;
    responseErrorInterceptor = null;
    vi.mocked(localStorageMock.getItem).mockReturnValue(null);
  });

  it('should have correct default configuration', async () => {
    const { apiClient } = await import('@/api/apiClient');
    expect(apiClient.defaults).toEqual(expect.objectContaining({
      baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
      headers: expect.objectContaining({
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'ngrok-skip-browser-warning': 'true'
      }),
    }));
  });

  it('includes authorization header when access token exists', async () => {
    vi.mocked(localStorageMock.getItem).mockImplementation((key) => key === 'access_token' ? 'test-token' : null);
    await import('@/api/apiClient');

    const result = requestInterceptorCallback!({ headers: {} });
    expect(result.headers.Authorization).toBe('Bearer test-token');
  });

  it('does not include authorization header when no access token', async () => {
    await import('@/api/apiClient');

    const result = requestInterceptorCallback!({ headers: {} });
    expect(result.headers.Authorization).toBeUndefined();
  });

  it('handles request interceptor errors', async () => {
    await import('@/api/apiClient');

    const error = new Error('Request failed');
    await expect(requestErrorInterceptor!(error)).rejects.toBe(error);
  });

  it('retries request with new token on 401', async () => {
    vi.mocked(localStorageMock.getItem).mockImplementation((key) => key === 'refresh_token' ? 'old-refresh-token' : null);
    const { default: axios } = await import('axios');
    vi.mocked(axios.post).mockResolvedValueOnce({
      data: {
        access_token: 'new-access-token',
        refresh_token: 'new-refresh-token',
      },
    });

    await import('@/api/apiClient');
    const originalRequest: { headers: Record<string, string>; _retry: boolean } = { headers: {}, _retry: false };
    const response = await responseErrorInterceptor!({
      response: { status: 401 },
      config: originalRequest,
    });

    expect(response).toEqual({ data: { retried: true } });
    expect(originalRequest._retry).toBe(true);
    expect(originalRequest.headers.Authorization).toBe('Bearer new-access-token');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('access_token', 'new-access-token');
    expect(localStorageMock.setItem).toHaveBeenCalledWith('refresh_token', 'new-refresh-token');
  });

  it('clears auth data on refresh token failure', async () => {
    vi.mocked(localStorageMock.getItem).mockImplementation((key) => key === 'refresh_token' ? 'old-refresh-token' : null);
    const { default: axios } = await import('axios');
    vi.mocked(axios.post).mockRejectedValueOnce(new Error('Refresh failed'));

    await import('@/api/apiClient');

    await expect(responseErrorInterceptor!({
      response: { status: 401 },
      config: { headers: {}, _retry: false },
    })).rejects.toThrow('Refresh failed');

    expect(localStorageMock.removeItem).toHaveBeenCalledWith('access_token');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
    expect(window.location.href).toBe('/');
  });

  it('handles network errors gracefully', async () => {
    await import('@/api/apiClient');
    const error = { response: { status: 500 }, config: {} };

    await expect(responseErrorInterceptor!(error)).rejects.toEqual(error);
  });

  it('uses correct base URL from environment configuration', async () => {
    const { apiClient } = await import('@/api/apiClient');
    expect(apiClient.defaults.baseURL).toBe(import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000');
  });

  it('handles request interceptor correctly', async () => {
    const { apiClient } = await import('@/api/apiClient');

    expect(apiClient.defaults.headers).toEqual(expect.objectContaining({
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
    }));
  });

  it('handles response interceptor correctly', async () => {
    await import('@/api/apiClient');

    const response = { data: { message: 'ok' }, status: 200 };
    expect(responseInterceptorCallback!(response)).toBe(response);
  });

  it('does not retry an already retried 401 request', async () => {
    await import('@/api/apiClient');

    const error = { response: { status: 401 }, config: { _retry: true } };
    await expect(responseErrorInterceptor!(error)).rejects.toEqual(error);
  });

  it('rejects when refresh token is missing', async () => {
    await import('@/api/apiClient');

    await expect(responseErrorInterceptor!({
      response: { status: 401 },
      config: { headers: {}, _retry: false },
    })).rejects.toThrow('Refresh token not found');
  });
});
