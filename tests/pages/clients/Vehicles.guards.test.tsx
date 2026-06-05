import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VehiclesPage from '@/pages/clients/Vehicles';
import { toast } from 'react-hot-toast';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    post: (...args: unknown[]) => mockPost(...args),
    put: (...args: unknown[]) => mockPut(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('@/components/common/FormModal', () => ({
  FormModal: ({ title, onSubmit }: any) => (
    <button type="button" data-testid={`submit-${title}`} onClick={() => onSubmit?.()}>
      Submit {title}
    </button>
  ),
}));

vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children }: any) => <div>{children}</div>,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <div>{children}</div>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

const renderPage = () => render(
  <MemoryRouter>
    <VehiclesPage />
  </MemoryRouter>
);

describe('VehiclesPage defensive guards', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: [] } });
    mockPost.mockResolvedValue({});
    mockPut.mockResolvedValue({});
    mockDelete.mockResolvedValue({});
  });

  it('safely exits edit submit when no edit vehicle is selected', async () => {
    renderPage();
    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('/vehicles/'));

    fireEvent.click(screen.getByTestId('submit-Edit Vehicle'));

    expect(mockPut).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalledWith('Vehicle updated successfully');
    expect(toast.error).not.toHaveBeenCalledWith('Failed to update vehicle');
  });

  it('safely exits delete confirmation when no vehicle is selected', async () => {
    renderPage();
    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('/vehicles/'));

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    expect(mockDelete).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalledWith('Vehicle removed successfully');
    expect(toast.error).not.toHaveBeenCalledWith('Failed to delete vehicle');
  });
});
