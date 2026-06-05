import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import ServiceManagement from '@/pages/workshop/service-management/ServiceManagement';

const mockGet = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: vi.fn(),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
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

vi.mock('@/components/ui/switch', () => ({
  Switch: ({ checked, disabled, onCheckedChange }: any) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-disabled={disabled ? 'true' : 'false'}
      onClick={() => onCheckedChange?.(!checked)}
    >
      Toggle
    </button>
  ),
}));

vi.mock('@/pages/workshop/service-management/DeleteServiceTypeDialog', () => ({
  DeleteServiceTypeDialog: ({ onConfirm }: any) => (
    <button type="button" data-testid="unguarded-delete-confirm" onClick={onConfirm}>
      Confirm Delete
    </button>
  ),
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const serviceType = {
  id: 'predefined-service',
  name: 'predefined oil change',
  description: 'cannot be toggled',
  estimated_duration_hours: 2,
  service_cost: 1500,
  category: 'maintenance',
  is_active: true,
  is_predefined: true,
};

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

describe('ServiceManagement defensive guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({
      data: {
        data: {
          service_types: [serviceType],
          total: 1,
          total_pages: 1,
        },
      },
    });
    mockPut.mockResolvedValue({});
    mockDelete.mockResolvedValue({});
  });

  it('blocks predefined service status changes even when the switch callback fires', async () => {
    renderPage();

    expect(await screen.findByText('Predefined Oil Change')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch'));

    expect(toast.error).toHaveBeenCalledWith('Cannot modify predefined service types.');
    expect(mockPut).not.toHaveBeenCalled();
  });

  it('safely exits delete confirmation when no service is selected', async () => {
    renderPage();
    await waitFor(() => expect(mockGet).toHaveBeenCalled());

    fireEvent.click(screen.getByTestId('unguarded-delete-confirm'));

    expect(mockDelete).not.toHaveBeenCalled();
  });
});
