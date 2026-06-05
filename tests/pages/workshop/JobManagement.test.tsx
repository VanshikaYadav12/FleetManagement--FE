import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import JobManagement from '@/pages/workshop/job-management/JobManagement';
import { toast } from 'react-hot-toast';

const mockGet = vi.fn();
const mockPatch = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
    patch: (...args: unknown[]) => mockPatch(...args),
  },
}));

vi.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <select
      data-testid="job-vehicle-select"
      value={value}
      onChange={(event) => onValueChange?.(event.target.value)}
    >
      {children}
    </select>
  ),
  SelectContent: ({ children }: any) => <>{children}</>,
  SelectItem: ({ children, value }: any) => <option value={value}>{children}</option>,
  SelectTrigger: ({ children }: any) => <>{children}</>,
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

const bookingGroup = {
  id: 'group-1',
  created_at: '2026-02-10T09:30:00.000Z',
  updated_at: '2026-02-10T10:30:00.000Z',
  client: { id: 'client-1', name: 'Amit Kumar', email: 'amit@example.com' },
  workshop: { id: 'workshop-1', name: 'Central Workshop' },
  bookings: [
    {
      id: 'booking-1',
      booking_date: '2026-02-12',
      booking_time: '10:00',
      booking_status: 'pending',
      created_at: '2026-02-10T09:30:00.000Z',
      updated_at: '2026-02-10T10:30:00.000Z',
      admin_confirmed: true,
      vehicle: null,
      vehicles: [
        {
          id: 'vehicle-1',
          brand: 'toyota',
          model: 'camry',
          vehicle_type: '4_wheeler',
          fuel_type: 'petrol',
          registration_number: 'MH12AB1234',
        },
      ],
      job_cards: [
        {
          id: 'job-card-1',
          booking_id: 'booking-1',
          assigned_to: null,
          services: [
            {
              id: 'service-1',
              service_name: 'Oil Change',
              service_type_id: 'type-1',
              status: 'pending',
            },
            {
              id: 'service-2',
              service_name: 'Brake Inspection',
              service_type_id: 'type-2',
              status: 'on_hold',
            },
            {
              id: 'service-3',
              service_name: 'Wheel Alignment',
              service_type_id: 'type-3',
              status: 'waiting_for_approval',
            },
            {
              id: 'service-4',
              service_name: 'Final Wash',
              service_type_id: 'type-4',
              status: 'completed',
            },
            {
              id: 'service-5',
              service_name: 'Custom Check',
              service_type_id: 'type-5',
              status: 'custom_status',
            },
            {
              id: 'service-6',
              service_name: '',
              service_type_id: 'type-6',
              status: 'pending',
            },
          ],
        },
      ],
    },
  ],
};

describe('JobManagement', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: [] } });
    mockPatch.mockResolvedValue({});
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<JobManagement />)).not.toThrow();
  });

  it('renders workshop layout', () => {
    renderWithRouter(<JobManagement />);
    expect(screen.getByRole('heading', { name: 'Job Management' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<JobManagement />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders job management interface', () => {
    renderWithRouter(<JobManagement />);
    
    expect(screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...')).toBeInTheDocument();
  });

  it('has correct routing setup', () => {
    renderWithRouter(<JobManagement />);
    
    expect(screen.getAllByRole('link', { name: 'Home' })[0]).toHaveAttribute('href', '/');
  });

  it('displays job management content', async () => {
    renderWithRouter(<JobManagement />);
    
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
  });

  it('handles job management interactions', () => {
    renderWithRouter(<JobManagement />);
    
    expect(screen.getByRole('button', { name: 'Pending' })).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    const { container } = renderWithRouter(<JobManagement />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders booking groups, expands details, and opens services modal', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);

    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Central Workshop'));

    expect(await screen.findByText('Booking Date')).toBeInTheDocument();
    expect(screen.getByText('Toyota')).toBeInTheDocument();
    expect(screen.getByText('MH12AB1234')).toBeInTheDocument();
    expect(screen.getByText('Service Timeline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /view services/i }));

    expect(await screen.findByText('Oil Change')).toBeInTheDocument();
    expect(screen.getAllByText('On Hold').length).toBeGreaterThan(0);
    expect(screen.getByText('Waiting For Approval')).toBeInTheDocument();
    expect(screen.getByText('Custom Status')).toBeInTheDocument();
    expect(screen.getByText('Service 6')).toBeInTheDocument();
    expect(screen.getAllByText('Amit Kumar').length).toBeGreaterThan(0);
    expect(screen.getByText(/Toyota Camry/)).toBeInTheDocument();

    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' })[0]);
    await waitFor(() => {
      expect(screen.queryByText('Oil Change')).not.toBeInTheDocument();
    });
  });

  it('marks a service as completed from the services modal', async () => {
    let resolvePatch: (value: unknown) => void = () => {};
    mockPatch.mockImplementation(() => new Promise((resolve) => {
      resolvePatch = resolve;
    }));
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);

    fireEvent.click(await screen.findByText('Central Workshop'));
    fireEvent.click(screen.getByRole('button', { name: /view services/i }));
    fireEvent.click((await screen.findAllByRole('button', { name: /mark as completed/i }))[0]);

    await waitFor(() => {
      expect(mockPatch).toHaveBeenCalledWith('/bookings/job-card-services/service-1/status', {
        status: 'completed',
      });
    });
    resolvePatch({});
    await waitFor(() => {
      expect(screen.getAllByText('Completed').length).toBeGreaterThan(0);
    });
  });

  it('shows an error toast when marking a service as completed fails', async () => {
    mockPatch.mockRejectedValueOnce(new Error('Update failed'));
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);

    fireEvent.click(await screen.findByText('Central Workshop'));
    fireEvent.click(screen.getByRole('button', { name: /view services/i }));
    fireEvent.click((await screen.findAllByRole('button', { name: /mark as completed/i }))[0]);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to update service status');
    });
  });

  it('renders empty services modal content when a booking has no services', async () => {
    const bookingWithoutServices = {
      ...bookingGroup,
      bookings: [
        {
          ...bookingGroup.bookings[0],
          job_cards: [],
        },
      ],
    };
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingWithoutServices],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);

    fireEvent.click(await screen.findByText('Central Workshop'));
    fireEvent.click(screen.getByRole('button', { name: /view services/i }));

    expect(await screen.findByText('No services available')).toBeInTheDocument();
  });

  it('supports a single vehicle object and client email fallback', async () => {
    const singleVehicleGroup = {
      ...bookingGroup,
      client: { id: 'client-2', email: 'client@example.com' },
      bookings: [
        {
          ...bookingGroup.bookings[0],
          vehicle: {
            id: 'vehicle-2',
            brand: 'honda',
            model: 'city',
            vehicle_type: '2_wheeler',
            fuel_type: 'electric',
            registration_number: 'DL01AB1234',
          },
          vehicles: [],
          booking_date: 'invalid-date',
          booking_time: '',
          admin_confirmed: false,
          booking_status: 'custom_status',
          created_at: '',
        },
      ],
    };
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [singleVehicleGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);

    expect(await screen.findByText('client@example.com')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Central Workshop'));

    expect(await screen.findByText('Honda')).toBeInTheDocument();
    expect(screen.getByText('City')).toBeInTheDocument();
    expect(screen.getByText('Electric')).toBeInTheDocument();
    expect(screen.getByText('DL01AB1234')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getByText('Custom Status')).toBeInTheDocument();
  });

  it('handles booking groups with missing ids, client details, and vehicles', async () => {
    const sparseGroup = {
      id: '',
      created_at: 'not-a-date',
      client: {},
      workshop: {},
      bookings: [
        {
          id: 'booking-without-vehicle',
          booking_date: '',
          booking_time: '',
          booking_status: undefined,
          created_at: undefined,
          admin_confirmed: undefined,
          vehicle: null,
          vehicles: [],
          job_cards: [],
        },
      ],
    };
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [sparseGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    const { container } = renderWithRouter(<JobManagement />);
    await waitFor(() => {
      expect(container.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
    });

    fireEvent.click(container.querySelectorAll('tbody tr')[0]);

    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /view services/i }));
    expect(await screen.findByText('No services available')).toBeInTheDocument();
  });

  it('executes multi-vehicle select callbacks and option renderers', async () => {
    const multiVehicleGroup = {
      ...bookingGroup,
      bookings: [
        {
          ...bookingGroup.bookings[0],
          vehicles: [
            bookingGroup.bookings[0].vehicles[0],
            {
              id: 'vehicle-2',
              brand: '',
              model: 'accord',
              vehicle_type: '4_wheeler',
              fuel_type: 'hybrid',
              registration_number: 'DL02CD5678',
            },
          ],
        },
      ],
    };
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [multiVehicleGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);
    fireEvent.click(await screen.findByText('Central Workshop'));

    const vehicleSelect = await screen.findByTestId('job-vehicle-select');
    fireEvent.click(vehicleSelect);
    expect(screen.getByText('Vehicle 2 — Unknown Accord (DL02CD5678)')).toBeInTheDocument();
    fireEvent.change(vehicleSelect, { target: { value: 'vehicle-2' } });

    expect(await screen.findByText('DL02CD5678')).toBeInTheDocument();
  });

  it('does not render details for a group without bookings', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [{ id: 'empty-group', client: {}, workshop: {}, bookings: [] }],
          total: 1,
          total_pages: 1,
        },
      },
    });

    const { container } = renderWithRouter(<JobManagement />);
    await waitFor(() => {
      expect(container.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
    });

    fireEvent.click(container.querySelectorAll('tbody tr')[0]);
    expect(screen.queryByText('Booking Date')).not.toBeInTheDocument();
  });

  it('filters by search and date range and clears date filters', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    const { container } = renderWithRouter(<JobManagement />);

    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...'), {
      target: { value: 'missing' },
    });
    expect(screen.getByText('No records match your search')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...'), {
      target: { value: '' },
    });
    const dateInputs = container.querySelectorAll('input[type="date"]');
    fireEvent.change(dateInputs[0], { target: { value: '2026-03-01' } });
    expect(screen.getByText('No pending bookings found')).toBeInTheDocument();
    fireEvent.change(dateInputs[1], { target: { value: '2026-01-01' } });
    expect(dateInputs[0]).toHaveValue('2026-03-01');
    expect(dateInputs[1]).toHaveValue('2026-01-01');

    fireEvent.click(within(dateInputs[0].parentElement as HTMLElement).getByRole('button'));
    fireEvent.click(within(dateInputs[1].parentElement as HTMLElement).getByRole('button'));
    expect(dateInputs[0]).toHaveValue('');
    expect(dateInputs[1]).toHaveValue('');
  });

  it('keeps matching rows visible when searching by id, workshop, client, or email', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 1,
          total_pages: 1,
        },
      },
    });

    renderWithRouter(<JobManagement />);
    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...');
    for (const query of ['group-1', 'central', 'amit', 'amit@example.com']) {
      fireEvent.change(searchInput, { target: { value: query } });
      expect(screen.getByText('Central Workshop')).toBeInTheDocument();
    }
  });

  it('changes tabs and requests the matching booking status', async () => {
    renderWithRouter(<JobManagement />);

    await waitFor(() => expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('booking_status=pending')));
    fireEvent.click(screen.getByRole('button', { name: 'Completed' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('booking_status=completed'));
    });
  });

  it('paginates booking groups', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [bookingGroup],
          total: 55,
          total_pages: 6,
        },
      },
    });

    const { container } = renderWithRouter(<JobManagement />);

    expect(await screen.findByText('Showing 1 to 10 of 55 results')).toBeInTheDocument();
    expect(screen.getByText('...')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '2' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=2'));
    });

    const paginationButtons = container.querySelectorAll('button[class*="h-8"][class*="w-8"]');
    fireEvent.click(paginationButtons[0]);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=1'));
    });

    fireEvent.click(screen.getByRole('button', { name: '2' }));
    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=2'));
    });

    const updatedPaginationButtons = container.querySelectorAll('button[class*="h-8"][class*="w-8"]');
    fireEvent.click(updatedPaginationButtons[updatedPaginationButtons.length - 1]);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith(expect.stringContaining('page=3'));
    });
  });

  it('shows an empty state when booking loading fails', async () => {
    mockGet.mockRejectedValueOnce(new Error('Network error'));

    renderWithRouter(<JobManagement />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
    expect(mockGet).toHaveBeenCalledTimes(1);
  });

  it('handles malformed booking response data as an empty state', async () => {
    mockGet.mockResolvedValueOnce({ data: { data: null } });

    renderWithRouter(<JobManagement />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
  });
});
