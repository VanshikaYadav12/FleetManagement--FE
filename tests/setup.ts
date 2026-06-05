// Polyfill TransformStream for MSW in jsdom environment
import { TransformStream } from 'web-streams-polyfill/ponyfill';
if (typeof globalThis.TransformStream === 'undefined') {
  globalThis.TransformStream = TransformStream as any;
}

import { beforeAll, afterEach, afterAll, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { server } from './mocks/server';
import '@testing-library/jest-dom';

// Mock console methods to reduce noise in tests
const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  // Suppress expected React warnings in tests
  const message = String(args[0]);
  if (
    message.includes('Warning: ReactDOM.render') ||
    message.includes('Warning: act') ||
    message.includes('Warning: An update to') ||
    message.includes('Base URL:') ||
    message.includes('API Error:') ||
    message.includes('MSW') ||
    message.includes('Refresh token failed')
  ) {
    return;
  }
  originalConsoleError.apply(console, args);
};

// Start server before all tests with warning only (not error) for unhandled requests
beforeAll(() => {
  server.listen({
    onUnhandledRequest: (request) => {
      // Only warn for external URLs in sandbox environment
      const url = request.url;
      if (url.includes('ngrok-free.dev') || url.includes('localhost:3000')) {
        return; // Silent pass for API URLs
      }
      console.warn(`Unhandled ${request.method} request to ${url}`);
    },
  });
});

// Reset handlers and cleanup after each test
afterEach(() => {
  server.resetHandlers();
  cleanup();
  vi.clearAllMocks();
});

// Close server after all tests
afterAll(() => server.close());
