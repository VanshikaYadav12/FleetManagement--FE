import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ServiceHistoryPage, {
  formatDateOnly,
  formatDateTime,
  getBadgeClass,
  normaliseStatus,
  parseRecords,
} from '@/pages/clients/ServiceHistory';
import { toast } from 'react-hot-toast';

const mockGet = vi.fn();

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

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {component}
    </MemoryRouter>
  );
};

const record = {
  id: 'group-1',
  created_at: '2026-03-01T09:15:00.000Z',
  updated_at: '2026-03-01T10:15:00.000Z',
  client: { id: 'client-1', name: 'Amit Kumar' },
  workshop: { id: 'workshop-1', name: 'Central Workshop' },
  bookings: [
    {
      id: 'booking-1',
      booking_date: '2026-03-05',
      booking_time: '10:30',
      booking_status: 'pending',
      admin_confirmed: true,
      created_at: '2026-03-01T09:15:00.000Z',
      updated_at: '2026-03-01T10:15:00.000Z',
      vehicle: {
        id: 'vehicle-1',
        vehicle_type: '4 Wheeler',
        brand: 'Toyota',
        model: 'Camry',
        fuel_type: 'Petrol',
        registration_number: 'MH12AB1234',
      },
      job_cards: [
        {
          id: 'job-card-1',
          booking_id: 'booking-1',
          status: 'pending',
          assigned_to: null,
          services: [
            {
              id: 'svc-1',
              service_type_id: 'type-1',
              service_name: 'Oil Change',
              status: 'waiting_for_approval',
            },
          ],
        },
      ],
    },
  ],
};

const secondRecord = {
  ...record,
  id: 'group-2',
  client: { id: 'client-2', name: 'Priya Shah' },
  workshop: { id: 'workshop-2', name: 'North Workshop' },
  created_at: '2026-04-01T11:00:00.000Z',
  bookings: [
    {
      ...record.bookings[0],
      id: 'booking-2',
      booking_status: 'completed',
      vehicle: {
        id: 'vehicle-2',
        vehicle_type: '2 Wheeler',
        brand: 'Honda',
        model: 'Activa',
        fuel_type: 'Petrol',
        registration_number: 'GJ01CD5678',
      },
    },
  ],
};

describe('ServiceHistoryPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { booking_groups: [] } });
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<ServiceHistoryPage />)).not.toThrow();
  });

  it('renders client layout', () => {
    renderWithRouter(<ServiceHistoryPage />);
    expect(screen.getByRole('heading', { name: 'Service History' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<ServiceHistoryPage />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders service history interface', async () => {
    renderWithRouter(<ServiceHistoryPage />);
    
    expect(screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pending' })).toBeInTheDocument();
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
  });

  it('covers service history helper edge cases directly', () => {
    expect(formatDateTime('not-a-date')).toBe('—');
    expect(formatDateTime('2026-03-01', '10:30')).toMatch(/01 Mar 2026/);
    expect(formatDateTime('2026-03-01')).toBe('01 Mar 2026');
    expect(formatDateOnly('not-a-date')).toBe('—');
    expect(getBadgeClass('mystery_status')).toBe('bg-gray-100 text-gray-600');
    expect(normaliseStatus(0)).toBe('0');
    expect(parseRecords(null)).toEqual([]);
    expect(parseRecords({ data: [{ id: 'from-data-array' }] })).toEqual([{ id: 'from-data-array' }]);
    expect(parseRecords({
      one: { two: { three: { four: { five: { six: [{ id: 'too-deep' }] } } } } },
    })).toEqual([]);
    expect(parseRecords({ nested: { value: [{ id: 'array-fallback' }] } })).toEqual([{ id: 'array-fallback' }]);
  });

  it('has correct routing setup', () => {
    renderWithRouter(<ServiceHistoryPage />);
    
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('displays service history content', async () => {
    renderWithRouter(<ServiceHistoryPage />);
    
    await waitFor(() => {
      expect(screen.getByText('No pending bookings found')).toBeInTheDocument();
    });
  });

  it('renders service history rows and expands booking details', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [record],
          total: 1,
        },
      },
    });

    renderWithRouter(<ServiceHistoryPage />);

    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();
    expect(screen.getByText('Amit Kumar')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Central Workshop'));

    expect(await screen.findByText('Booking Date')).toBeInTheDocument();
    expect(screen.getByText('Toyota')).toBeInTheDocument();
    expect(screen.getByText('Camry')).toBeInTheDocument();
    expect(screen.getByText('MH12AB1234')).toBeInTheDocument();
    expect(screen.getByText('Service Timeline')).toBeInTheDocument();
  });

  it('opens service details modal from an expanded booking', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [record],
          total: 1,
        },
      },
    });

    renderWithRouter(<ServiceHistoryPage />);

    fireEvent.click(await screen.findByText('Central Workshop'));
    fireEvent.click(screen.getByRole('button', { name: /view services/i }));

    expect(await screen.findByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Oil Change')).toBeInTheDocument();
    expect(screen.getByText('Waiting For Approval')).toBeInTheDocument();
    expect(screen.getAllByText('Amit Kumar').length).toBeGreaterThan(0);
    expect(screen.getByText(/Toyota Camry/)).toBeInTheDocument();
  });

  it('filters records by search and resets search on tab change', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [record],
          total: 1,
        },
      },
    });

    renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText('Search by booking ID, workshop, vehicle or customer...');
    fireEvent.change(searchInput, { target: { value: 'missing' } });
    expect(screen.getByText('No records match your search')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Completed' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/bookings/my-booking-groups?page=1&page_size=10&booking_status=completed');
    });
    expect(searchInput).toHaveValue('');
  });

  it('loads more service history records and handles load-more failures', async () => {
    mockGet
      .mockResolvedValueOnce({
        data: {
          data: {
            booking_groups: [record],
            total: 11,
          },
        },
      })
      .mockRejectedValueOnce({
        response: { data: { message: 'Failed to load next page' } },
      });

    renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();

    const loadMoreButton = screen.getByRole('button', { name: /load more/i });
    expect(within(loadMoreButton).getByText('(1 / 11)')).toBeInTheDocument();
    fireEvent.click(loadMoreButton);

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/bookings/my-booking-groups?page=2&page_size=10&booking_status=pending');
    });
  });

  it('loads more records successfully from array response data', async () => {
    mockGet
      .mockResolvedValueOnce({
        data: {
          data: {
            results: [record],
            count: 11,
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          data: {
            results: [secondRecord],
            count: 11,
          },
        },
      });

    renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /load more/i }));

    expect(await screen.findByText('North Workshop')).toBeInTheDocument();
    expect(screen.getByText('Priya Shah')).toBeInTheDocument();
  });

  it('renders service history records returned as a raw array', async () => {
    mockGet.mockResolvedValueOnce({ data: [record] });

    renderWithRouter(<ServiceHistoryPage />);

    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();
    expect(screen.getByText('Amit Kumar')).toBeInTheDocument();
  });

  it('supports deep nested results response shapes', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        payload: {
          nested: {
            results: [record],
          },
        },
        total_count: 1,
      },
    });

    renderWithRouter(<ServiceHistoryPage />);

    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();
    expect(screen.getByText('Amit Kumar')).toBeInTheDocument();
  });

  it('switches selected vehicle details and shows empty services when no services exist', async () => {
    const multiVehicleRecord = {
      ...record,
      bookings: [
        record.bookings[0],
        {
          ...record.bookings[0],
          id: 'booking-with-empty-services',
          booking_date: '2026-03-06',
          admin_confirmed: false,
          vehicle: {
            id: 'vehicle-2',
            vehicle_type: '2 Wheeler',
            brand: 'Honda',
            model: 'Activa',
            fuel_type: 'Petrol',
            registration_number: 'GJ01CD5678',
          },
          job_cards: [],
        },
      ],
    };
    mockGet.mockResolvedValue({
      data: {
        data: {
          booking_groups: [multiVehicleRecord],
          total: 1,
        },
      },
    });

    renderWithRouter(<ServiceHistoryPage />);
    fireEvent.click(await screen.findByText('Central Workshop'));

    const vehicleSelect = screen.getByDisplayValue('Vehicle 1 — Toyota Camry (MH12AB1234)');
    fireEvent.click(vehicleSelect);
    fireEvent.change(vehicleSelect, { target: { value: 'vehicle-2' } });

    expect(screen.getByText('Honda')).toBeInTheDocument();
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('GJ01CD5678')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /view services/i }));
    expect(await screen.findByText('No service details available')).toBeInTheDocument();
    expect(screen.getAllByText(/Honda Activa/).length).toBeGreaterThan(0);
    fireEvent.click(within(screen.getByRole('dialog')).getAllByRole('button', { name: 'Close' })[0]);
    await waitFor(() => {
      expect(screen.queryByText('No service details available')).not.toBeInTheDocument();
    });
  });

  it('renders sparse records with fallback values and service defaults', async () => {
    const sparseRecord = {
      id: '',
      client: {},
      workshop: {},
      bookings: [
        {
          id: 'sparse-booking',
          booking_date: '',
          booking_status: undefined,
          admin_confirmed: undefined,
          vehicle: null,
          job_cards: [
            {
              id: 'job-card-sparse',
              services: [
                {
                  id: undefined,
                  service_name: null,
                  service_type_id: undefined,
                  status: null,
                },
              ],
            },
          ],
        },
      ],
    };
    mockGet.mockResolvedValueOnce({
      data: {
        data: [sparseRecord],
        count: 1,
      },
    });

    const { container } = renderWithRouter(<ServiceHistoryPage />);
    await waitFor(() => {
      expect(screen.queryByText('No pending bookings found')).not.toBeInTheDocument();
    });

    fireEvent.click(container.querySelectorAll('tbody tr')[0]);

    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /view services/i }));
    expect(await screen.findByText('Service 1')).toBeInTheDocument();
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
  });

  it('shows No when the first booking is explicitly not admin confirmed', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        data: {
          booking_groups: [
            {
              ...record,
              bookings: [
                {
                  ...record.bookings[0],
                  admin_confirmed: false,
                },
              ],
            },
          ],
          total: 1,
        },
      },
    });

    renderWithRouter(<ServiceHistoryPage />);
    fireEvent.click(await screen.findByText('Central Workshop'));

    expect(await screen.findByText('Admin Confirmed')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('uses the default toast message when load more fails without an API message', async () => {
    mockGet
      .mockResolvedValueOnce({
        data: {
          data: {
            booking_groups: [record],
            total: 11,
          },
        },
      })
      .mockRejectedValueOnce(new Error('Network failed'));

    renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('Central Workshop')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /load more/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to load more');
    });
  });

  it('handles malformed data and API failures with the empty state', async () => {
    mockGet.mockRejectedValueOnce({
      response: { data: { message: 'Could not load history' } },
    });

    const { unmount } = renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();

    unmount();
    mockGet.mockResolvedValueOnce({ data: { data: { nested: { list: [] } } } });
    renderWithRouter(<ServiceHistoryPage />);
    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
  });
});
