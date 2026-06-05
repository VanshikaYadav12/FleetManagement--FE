import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ServiceManagement from '@/pages/workshop/service-management/ServiceManagement';
import { DeleteServiceTypeDialog } from '@/pages/workshop/service-management/DeleteServiceTypeDialog';
import { ViewServiceTypeDialog } from '@/pages/workshop/service-management/ViewServiceTypeDialog';

HTMLElement.prototype.scrollIntoView = vi.fn();
HTMLElement.prototype.hasPointerCapture = vi.fn(() => false);
HTMLElement.prototype.setPointerCapture = vi.fn();
HTMLElement.prototype.releasePointerCapture = vi.fn();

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

const renderWithRouter = (component: React.ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        {component}
      </MemoryRouter>
    </QueryClientProvider>
  );
};

const serviceType = {
  id: 'service-type-1',
  name: 'oil change',
  description: 'engine oil replacement',
  estimated_duration_hours: 2,
  service_cost: 1500,
  category: 'maintenance',
  is_active: true,
  is_predefined: false,
  updated_at: '2026-03-10T10:00:00.000Z',
};

const serviceListResponse = {
  data: {
    data: {
      service_types: [serviceType],
      total: 25,
      total_pages: 3,
    },
  },
};

describe('ServiceManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: { service_types: [] } } });
    mockPost.mockResolvedValue({});
    mockPut.mockResolvedValue({});
    mockDelete.mockResolvedValue({});
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<ServiceManagement />)).not.toThrow();
  });

  it('renders workshop layout', () => {
    renderWithRouter(<ServiceManagement />);
    expect(screen.getByRole('heading', { name: 'Service Management' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<ServiceManagement />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders service management interface', () => {
    renderWithRouter(<ServiceManagement />);
    
    expect(screen.getByRole('button', { name: /create service type/i })).toBeInTheDocument();
  });

  it('has correct routing setup', () => {
    renderWithRouter(<ServiceManagement />);
    
    expect(screen.getAllByRole('link', { name: 'Home' })[0]).toHaveAttribute('href', '/');
  });

  it('displays service management content', async () => {
    renderWithRouter(<ServiceManagement />);
    
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
  });

  it('handles service management interactions', () => {
    renderWithRouter(<ServiceManagement />);
    
    expect(screen.getByRole('button', { name: /create service type/i })).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    const { container } = renderWithRouter(<ServiceManagement />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders service type rows and pagination from the API', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);

    expect(await screen.findByText('Oil Change')).toBeInTheDocument();
    expect(screen.getByText('Engine Oil Replacement')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 10 of 25 results')).toBeInTheDocument();
  });

  it('changes status filter and requests active services', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    expect(await screen.findByText('Oil Change')).toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'active' } });

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('is_active=true'));
    });
  });

  it('toggles service active status', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    const statusSwitch = await screen.findByRole('switch');
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/service-types/service-type-1', {
        is_active: false,
      });
    });
  });

  it('shows an error path when status toggle fails', async () => {
    mockGet.mockResolvedValue(serviceListResponse);
    mockPut.mockRejectedValueOnce(new Error('Update failed'));

    renderWithRouter(<ServiceManagement />);
    const statusSwitch = await screen.findByRole('switch');
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/service-types/service-type-1', {
        is_active: false,
      });
    });
  });

  it('renders fetch error state and retries', async () => {
    mockGet.mockRejectedValueOnce(new Error('Network error'));

    renderWithRouter(<ServiceManagement />);

    expect(await screen.findByText('Failed to load service types.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledTimes(2);
    });
  });

  it('prevents status changes for predefined service types', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          service_types: [{ ...serviceType, is_predefined: true }],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<ServiceManagement />);
    const statusSwitch = await screen.findByRole('switch');

    expect(statusSwitch).toBeDisabled();
    fireEvent.click(statusSwitch);
    expect(mockPut).not.toHaveBeenCalled();
  });

  it('validates and creates a service type', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    fireEvent.click(screen.getByRole('button', { name: /create service type/i }));

    const form = screen.getByRole('form', { name: 'Create Service Type' });
    fireEvent.submit(form);
    await waitFor(() => expect(mockPost).not.toHaveBeenCalled());

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: 'Wheel Alignment' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Align all wheels' } });
    fireEvent.change(screen.getByLabelText('Duration (hours)'), { target: { value: '1.5' } });
    fireEvent.change(screen.getByLabelText('Cost'), { target: { value: '1200' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Maintenance' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/service-types/', {
        name: 'Wheel Alignment',
        description: 'Align all wheels',
        estimated_duration_hours: 1.5,
        service_cost: 1200,
        category: 'Maintenance',
        is_active: true,
      });
    });
  });

  it('shows real-time validation errors for invalid form values', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    fireEvent.click(screen.getByRole('button', { name: /create service type/i }));

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: '@@@' } });
    expect(await screen.findByText('Service name can only contain letters, numbers, spaces, and hyphens')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: '123' } });
    expect(await screen.findByText('Service name must contain at least one letter')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Duration (hours)'), { target: { value: '-1' } });
    expect(await screen.findByText(/duration must be/i)).toBeInTheDocument();
  });

  it('keeps the create modal open when create fails and resets it on cancel', async () => {
    mockGet.mockResolvedValue(serviceListResponse);
    mockPost.mockRejectedValueOnce(new Error('Create failed'));

    renderWithRouter(<ServiceManagement />);
    fireEvent.click(screen.getByRole('button', { name: /create service type/i }));

    const form = screen.getByRole('form', { name: 'Create Service Type' });
    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: 'Wheel Alignment' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Align all wheels' } });
    fireEvent.change(screen.getByLabelText('Duration (hours)'), { target: { value: '1.5' } });
    fireEvent.change(screen.getByLabelText('Cost'), { target: { value: '1200' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Maintenance' } });
    fireEvent.submit(form);

    await waitFor(() => expect(mockPost).toHaveBeenCalled());
    expect(screen.getByRole('form', { name: 'Create Service Type' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('form', { name: 'Create Service Type' })).not.toBeInTheDocument();
    });
  });

  it('edits an existing service type', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    const [editButton] = within(row).getAllByRole('button');
    fireEvent.click(editButton);

    const form = screen.getByRole('form', { name: 'Edit Service Type' });
    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: 'Premium Oil Change' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/service-types/service-type-1', expect.objectContaining({
        name: 'Premium Oil Change',
      }));
    });
  });

  it('keeps the edit modal open when update fails', async () => {
    mockGet.mockResolvedValue(serviceListResponse);
    mockPut.mockRejectedValueOnce(new Error('Update failed'));

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    const [editButton] = within(row).getAllByRole('button');
    fireEvent.click(editButton);

    fireEvent.change(screen.getByLabelText('Service Name'), { target: { value: 'Premium Oil Change' } });
    fireEvent.submit(screen.getByRole('form', { name: 'Edit Service Type' }));

    await waitFor(() => expect(mockPut).toHaveBeenCalled());
    expect(screen.getByRole('form', { name: 'Edit Service Type' })).toBeInTheDocument();
  });

  it('deletes a service type after confirmation', async () => {
    mockGet.mockResolvedValue(serviceListResponse);

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    const [, deleteButton] = within(row).getAllByRole('button');
    fireEvent.click(deleteButton);

    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith('/service-types/service-type-1');
    });
  });

  it('cancels delete and keeps the dialog open when delete fails', async () => {
    mockGet.mockResolvedValue(serviceListResponse);
    mockDelete.mockRejectedValueOnce(new Error('Delete failed'));

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    const [, deleteButton] = within(row).getAllByRole('button');
    fireEvent.click(deleteButton);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByText(/are you sure you want to delete/i)).not.toBeInTheDocument());

    fireEvent.click(deleteButton);
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(mockDelete).toHaveBeenCalledWith('/service-types/service-type-1'));
    expect(screen.getByText(/are you sure you want to delete/i)).toBeInTheDocument();
  });

  it('opens service type details from the row menu', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/service-types/service-type-1') {
        return Promise.resolve({ data: { data: serviceType } });
      }
      return Promise.resolve(serviceListResponse);
    });

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    fireEvent.pointerDown(within(row).getByTitle('More options'));
    fireEvent.click(await screen.findByText('View Details'));

    expect(await screen.findByText('Service Type Details')).toBeInTheDocument();
    expect(await screen.findByText('₹1,500')).toBeInTheDocument();
    expect(screen.getByText('2 hours')).toBeInTheDocument();
  });

  it('closes service type details and clears the selected service id', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/service-types/service-type-1') {
        return Promise.resolve({ data: { data: serviceType } });
      }
      return Promise.resolve(serviceListResponse);
    });

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    fireEvent.pointerDown(within(row).getByTitle('More options'));
    fireEvent.click(await screen.findByText('View Details'));

    expect(await screen.findByText('Service Type Details')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    await waitFor(() => {
      expect(screen.queryByText('Service Type Details')).not.toBeInTheDocument();
    });
  });

  it('shows an empty details state when service detail loading fails', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/service-types/service-type-1') {
        return Promise.reject(new Error('Details failed'));
      }
      return Promise.resolve(serviceListResponse);
    });

    renderWithRouter(<ServiceManagement />);
    const row = (await screen.findByText('Oil Change')).closest('tr') as HTMLElement;
    fireEvent.pointerDown(within(row).getByTitle('More options'));
    fireEvent.click(await screen.findByText('View Details'));

    expect(await screen.findByText('Service Type Details')).toBeInTheDocument();
    expect(await screen.findByText('No data available')).toBeInTheDocument();
  });

  it('paginates service types and falls back on fetch failure', async () => {
    mockGet.mockResolvedValueOnce(serviceListResponse);
    mockGet.mockRejectedValueOnce(new Error('Network error'));

    renderWithRouter(<ServiceManagement />);
    expect(await screen.findByText('Showing 1 to 10 of 25 results')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2' }));

    await waitFor(() => {
      expect(screen.getByText('Oil Change')).toBeInTheDocument();
    });
  });

  it('uses pagination next and previous controls with ellipsis', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          service_types: [serviceType],
          total: 55,
          total_pages: 6,
        },
      },
    });

    const { container } = renderWithRouter(<ServiceManagement />);
    expect(await screen.findByText('Showing 1 to 10 of 55 results')).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();

    let paginationButtons = container.querySelectorAll('button[class*="h-8"][class*="w-8"]');
    fireEvent.click(paginationButtons[paginationButtons.length - 1]);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=2'));
    });

    paginationButtons = container.querySelectorAll('button[class*="h-8"][class*="w-8"]');
    fireEvent.click(paginationButtons[0]);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=1'));
    });
  });

  it('renders delete dialog deleting state', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onOpenChange = vi.fn();

    render(
      <DeleteServiceTypeDialog
        open
        onOpenChange={onOpenChange}
        serviceName="Oil Change"
        onConfirm={onConfirm}
        onCancel={onCancel}
        isDeleting
      />
    );

    expect(screen.getByText('Oil Change')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Deleting...' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });

  it('renders inactive service detail state without updated timestamp', () => {
    render(
      <ViewServiceTypeDialog
        open
        onOpenChange={vi.fn()}
        serviceData={{
          ...serviceType,
          is_active: false,
          updated_at: undefined,
        }}
      />
    );

    expect(screen.getByText('Service Type Details')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    expect(screen.queryByText('Last Updated')).not.toBeInTheDocument();
  });
});
