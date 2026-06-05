import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import VehicleServiceHistoryPage from '@/pages/clients/VehicleServiceHistory';
import { toast } from 'react-hot-toast';

const mockGet = vi.fn();
const mockNavigate = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: (...args: unknown[]) => mockGet(...args),
  },
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderWithRoute = (initialPath = '/client/vehicles/vehicle-1/service-history') => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/client/vehicles/:vehicleId/service-history" element={<VehicleServiceHistoryPage />} />
      </Routes>
    </MemoryRouter>
  );
};

const renderWithoutVehicleId = () => {
  return render(
    <MemoryRouter initialEntries={['/client/vehicle-service-history']}>
      <Routes>
        <Route path="/client/vehicle-service-history" element={<VehicleServiceHistoryPage />} />
      </Routes>
    </MemoryRouter>
  );
};

const vehicle = {
  id: 'vehicle-1',
  brand: 'Toyota',
  model: 'Camry',
  registration_number: 'MH12AB1234',
  vehicle_type: '4_wheeler',
  fuel_type: 'petrol',
};

const completedBooking = {
  id: 'booking-completed-1234',
  booking_date: '2026-03-05',
  booking_time: '10:30',
  booking_status: 'completed',
  admin_confirmed: true,
  created_at: '2026-03-01T09:15:00.000Z',
  job_card: {
    id: 'job-card-1',
    status: 'in_progress',
    assigned_to: null,
    services: [
      {
        id: 'svc-1',
        service_name: 'Oil Change',
        status: 'completed',
      },
      {
        id: 'svc-2',
        service_name: 'Brake Inspection',
        status: 'waiting_for_approval',
      },
    ],
  },
};

describe('VehicleServiceHistoryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: { bookings: [], vehicle } } });
  });

  it('renders without crashing and requests bookings for the route vehicle', async () => {
    expect(() => renderWithRoute()).not.toThrow();

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/bookings/vehicles/vehicle-1/bookings');
    });
  });

  it('renders breadcrumb navigation and vehicle metadata from the API', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          vehicle,
          bookings: [completedBooking],
        },
      },
    });

    renderWithRoute();

    expect(await screen.findByRole('heading', { name: 'Service History' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/client/dashboard');
    expect(screen.getByRole('link', { name: 'Vehicle Management' })).toHaveAttribute('href', '/client/vehicles');
    expect(screen.getByText(/Toyota Camry/)).toBeInTheDocument();
    expect(screen.getByText('MH12AB1234')).toBeInTheDocument();
  });

  it('navigates back to vehicle management from the back button', async () => {
    renderWithRoute();

    await waitFor(() => expect(mockGet).toHaveBeenCalled());
    const backButton = screen.getAllByRole('button')[0];
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith('/client/vehicles');
  });

  it('renders service records, job card details, services, and timeline steps', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          vehicle,
          bookings: [completedBooking],
        },
      },
    });

    renderWithRoute();

    expect(await screen.findByText('1 service record found')).toBeInTheDocument();
    expect(screen.getByText('Service #1')).toBeInTheDocument();
    expect(screen.getByText('booking-…')).toBeInTheDocument();
    expect(screen.getByText('05 Mar 2026')).toBeInTheDocument();
    expect(screen.getByText('01 Mar 2026')).toBeInTheDocument();
    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('Job Card Status')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Oil Change')).toBeInTheDocument();
    expect(screen.getByText('Brake Inspection')).toBeInTheDocument();
    expect(screen.getByText('Waiting For Approval')).toBeInTheDocument();

    expect(screen.getByText('Service Timeline')).toBeInTheDocument();
    expect(screen.getByText('Request Submitted')).toBeInTheDocument();
    expect(screen.getByText('Ready for Pickup')).toBeInTheDocument();
  });

  it('renders multiple booking records and empty service states', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          vehicle,
          bookings: [
            completedBooking,
            {
              id: 'booking-pending-1234',
              booking_date: 'not-a-date',
              booking_status: 'pending',
              admin_confirmed: false,
              job_card: {
                id: 'job-card-2',
                status: 'custom_status',
                assigned_to: null,
                services: [],
              },
            },
            {
              id: 'booking-no-job-card',
              booking_date: '',
              booking_status: 'on_hold',
              admin_confirmed: false,
              job_card: null,
            },
          ],
        },
      },
    });

    renderWithRoute();

    expect(await screen.findByText('3 service records found')).toBeInTheDocument();
    expect(screen.getByText('Service #2')).toBeInTheDocument();
    expect(screen.getByText('Service #3')).toBeInTheDocument();
    expect(screen.getAllByText('No').length).toBeGreaterThan(0);
    expect(screen.getByText('Custom Status')).toBeInTheDocument();
    expect(screen.getAllByText('No services recorded').length).toBeGreaterThan(0);
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getByText('On Hold')).toBeInTheDocument();
  });

  it('renders fallback labels for sparse vehicle service records', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          bookings: [
            {
              id: 'booking-sparse-history',
              booking_date: '',
              booking_status: undefined,
              admin_confirmed: false,
              job_card: {
                id: 'job-card-sparse',
                status: undefined,
                services: [
                  {
                    id: 'sparse-service',
                    service_name: 'Diagnostic Check',
                    status: undefined,
                  },
                ],
              },
            },
          ],
        },
      },
    });

    renderWithRoute();

    expect(await screen.findByText('1 service record found')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getAllByText('No').length).toBeGreaterThan(0);
    expect(screen.getByText('Diagnostic Check')).toBeInTheDocument();
  });

  it('does not request history when vehicle id is missing', () => {
    renderWithoutVehicleId();

    expect(mockGet).not.toHaveBeenCalled();
    expect(screen.getByRole('heading', { name: 'Service History' })).toBeInTheDocument();
  });

  it('renders an empty state when the vehicle has no bookings', async () => {
    mockGet.mockResolvedValue({ data: { data: { bookings: [], vehicle } } });

    renderWithRoute();

    expect(await screen.findByText('No service history found')).toBeInTheDocument();
    expect(screen.getByText('This vehicle has no service bookings yet.')).toBeInTheDocument();
  });

  it('handles malformed API data as an empty service history', async () => {
    mockGet.mockResolvedValue({ data: { data: null } });

    renderWithRoute();

    expect(await screen.findByText('No service history found')).toBeInTheDocument();
  });

  it('shows the API error message and falls back to the empty state', async () => {
    mockGet.mockRejectedValueOnce({
      response: { data: { message: 'Could not load vehicle service history' } },
    });

    renderWithRoute();

    expect(await screen.findByText('No service history found')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Could not load vehicle service history');
  });

  it('uses the default error message when the API error has no message', async () => {
    mockGet.mockRejectedValueOnce(new Error('Network error'));

    renderWithRoute();

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load service history');
    });
  });

  it('keeps stale requests from updating state after unmount', async () => {
    let resolveRequest: (value: unknown) => void = () => {};
    mockGet.mockImplementationOnce(() => new Promise((resolve) => {
      resolveRequest = resolve;
    }));

    const { unmount } = renderWithRoute();
    unmount();
    resolveRequest({ data: { data: { vehicle, bookings: [completedBooking] } } });

    await waitFor(() => {
      expect(screen.queryByText('1 service record found')).not.toBeInTheDocument();
    });
  });

  it('keeps stale rejected requests from showing an error after unmount', async () => {
    let rejectRequest: (value: unknown) => void = () => {};
    mockGet.mockImplementationOnce(() => new Promise((_resolve, reject) => {
      rejectRequest = reject;
    }));

    const { unmount } = renderWithRoute();
    unmount();
    rejectRequest({ response: { data: { message: 'Late failure' } } });

    await waitFor(() => {
      expect(toast.error).not.toHaveBeenCalledWith('Late failure');
    });
  });

  it('scopes assertions within each service card', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          vehicle,
          bookings: [completedBooking],
        },
      },
    });

    const { container } = renderWithRoute();

    expect(await screen.findByText('Service #1')).toBeInTheDocument();
    const card = container.querySelector('.rounded-2xl.border') as HTMLElement;
    expect(within(card).getAllByText('Completed').length).toBeGreaterThan(0);
    expect(within(card).getByText('Admin Confirmed')).toBeInTheDocument();
  });
});
