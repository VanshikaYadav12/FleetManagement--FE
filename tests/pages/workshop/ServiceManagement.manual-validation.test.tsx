import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ServiceManagement from '@/pages/workshop/service-management/ServiceManagement';

const mockGet = vi.fn();

vi.mock('zod', () => {
  class ZodError extends Error {
    issues: Array<{ path: Array<string | number>; message: string }> = [];
  }

  const schema = {
    min: () => schema,
    max: () => schema,
    refine: () => schema,
    parse: () => undefined,
  };

  return {
    z: {
      string: () => schema,
      number: () => schema,
      boolean: () => schema,
      object: (shape: Record<string, unknown>) => ({
        shape,
        parse: () => undefined,
      }),
      ZodError,
    },
  };
});

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <select value={value} onChange={(event) => onValueChange?.(event.target.value)}>
      {children}
    </select>
  ),
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ children, value }: any) => <option value={value}>{children}</option>,
  SelectTrigger: () => null,
  SelectValue: () => null,
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderPage = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ServiceManagement />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('ServiceManagement manual validation fallbacks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({
      data: {
        data: {
          service_types: [],
          total: 0,
          total_pages: 1,
        },
      },
    });
  });

  it('runs the manual service name validation error branches', async () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: /create service type/i }));

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: '@@@' } });
    expect(await screen.findByText('Service name can only contain letters, numbers, spaces, and hyphens')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: '123' } });
    expect(await screen.findByText('Service name must contain at least one letter')).toBeInTheDocument();
  });
});
