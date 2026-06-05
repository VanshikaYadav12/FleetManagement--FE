import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BookingsPage from '@/pages/clients/Bookings';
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

const booking = {
  id: 'booking-internal-1',
  booking_id: 'BK-1001',
  vehicle_name: 'Toyota Camry',
  registration_number: 'MH12AB1234',
  customer_name: 'Amit Kumar',
  service_type: ['Oil Change', 'Wheel Alignment'],
  scheduled_date: '2026-02-15T00:00:00.000Z',
};

describe('BookingsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: [] } });
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<BookingsPage />)).not.toThrow();
  });

  it('renders client layout', () => {
    renderWithRouter(<BookingsPage />);
    expect(screen.getByRole('heading', { name: 'My Bookings' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<BookingsPage />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders bookings management interface', async () => {
    renderWithRouter(<BookingsPage />);
    
    expect(screen.getByPlaceholderText('Search by booking ID, vehicle or customer…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pending' })).toBeInTheDocument();
    await waitFor(() => expect(mockGet).toHaveBeenCalled());
  });

  it('has correct routing setup', () => {
    renderWithRouter(<BookingsPage />);
    
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('displays bookings content', async () => {
    renderWithRouter(<BookingsPage />);

    await waitFor(() => {
      expect(screen.getByText('No pending bookings found')).toBeInTheDocument();
    });
  });

  it('handles booking interactions', () => {
    renderWithRouter(<BookingsPage />);
    
    expect(screen.getByRole('button', { name: 'Completed' })).toBeInTheDocument();
  });

  it('renders booking rows returned as a direct data array', async () => {
    mockGet.mockResolvedValue({ data: { data: [booking] } });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
    expect(screen.getByText('MH12AB1234')).toBeInTheDocument();
    expect(screen.getByText('Amit Kumar')).toBeInTheDocument();
    expect(screen.getByText('Oil Change, Wheel Alignment')).toBeInTheDocument();
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
  });

  it('renders booking rows returned as a raw array', async () => {
    mockGet.mockResolvedValue({ data: [booking] });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();
    expect(screen.getByText('Toyota Camry')).toBeInTheDocument();
  });

  it('renders fallback values for sparse booking records', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: [
          {
            id: 'booking-sparse',
            service_type: undefined,
          },
        ],
      },
    });

    renderWithRouter(<BookingsPage />);

    const row = (await screen.findByText('#booking-sparse')).closest('tr') as HTMLElement;
    expect(within(row).getAllByText('—').length).toBeGreaterThanOrEqual(3);
    expect(within(row).getByText('Pending')).toBeInTheDocument();
  });

  it('renders string service labels and created date fallback', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: [
          {
            ...booking,
            id: 'booking-created-date',
            booking_id: 'BK-2002',
            service_type: 'Brake Service',
            scheduled_date: undefined,
            created_at: '2026-04-20T12:00:00.000Z',
          },
        ],
      },
    });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('#BK-2002')).toBeInTheDocument();
    expect(screen.getByText('Brake Service')).toBeInTheDocument();
    expect(screen.getByText('20 Apr 2026')).toBeInTheDocument();
  });

  it('parses bookings from results and bookings response shapes', async () => {
    mockGet
      .mockResolvedValueOnce({ data: { results: [booking] } })
      .mockResolvedValueOnce({ data: { bookings: [{ ...booking, id: 'booking-2', booking_id: undefined }] } });

    const { unmount } = renderWithRouter(<BookingsPage />);
    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();

    unmount();
    renderWithRouter(<BookingsPage />);
    expect(await screen.findByText('#booking-2')).toBeInTheDocument();
  });

  it('handles null and malformed booking response payloads as empty', async () => {
    mockGet.mockResolvedValueOnce({ data: null });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
  });

  it('handles unrecognized booking object response as empty', async () => {
    mockGet.mockResolvedValueOnce({ data: { unexpected: true } });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
  });

  it('filters bookings by search text', async () => {
    mockGet.mockResolvedValue({ data: { data: [booking] } });

    renderWithRouter(<BookingsPage />);
    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search by booking ID, vehicle or customer…'), {
      target: { value: 'Honda' },
    });

    expect(screen.getByText('No bookings match your search')).toBeInTheDocument();
  });

  it('switches tabs, resets search, and fetches the selected status', async () => {
    mockGet.mockResolvedValue({ data: { data: [booking] } });

    renderWithRouter(<BookingsPage />);
    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search by booking ID, vehicle or customer…'), {
      target: { value: 'Amit' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Completed' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/bookings/my-booking-groups?booking_status=completed');
    });
    expect(screen.getByPlaceholderText('Search by booking ID, vehicle or customer…')).toHaveValue('');
    expect(within(screen.getByText('#BK-1001').closest('tr') as HTMLElement).getByText('Completed')).toBeInTheDocument();
  });

  it('shows toast-backed empty state when the API fails', async () => {
    mockGet.mockRejectedValue({
      response: { data: { message: 'Could not load bookings' } },
    });

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Could not load bookings');
  });

  it('uses the default toast message when API failure has no response message', async () => {
    mockGet.mockRejectedValueOnce(new Error('Network failed'));

    renderWithRouter(<BookingsPage />);

    expect(await screen.findByText('No pending bookings found')).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Failed to load bookings');
  });

  it('does not update state from a fulfilled request after unmount', async () => {
    let resolveRequest: (value: unknown) => void = () => {};
    mockGet.mockImplementationOnce(() => new Promise((resolve) => {
      resolveRequest = resolve;
    }));

    const { unmount } = renderWithRouter(<BookingsPage />);
    unmount();
    resolveRequest({ data: { data: [booking] } });

    await waitFor(() => {
      expect(screen.queryByText('#BK-1001')).not.toBeInTheDocument();
    });
  });

  it('does not update state from a rejected request after unmount', async () => {
    let rejectRequest: (value: unknown) => void = () => {};
    mockGet.mockImplementationOnce(() => new Promise((_resolve, reject) => {
      rejectRequest = reject;
    }));

    const { unmount } = renderWithRouter(<BookingsPage />);
    unmount();
    rejectRequest({ response: { data: { message: 'Late booking failure' } } });

    await waitFor(() => {
      expect(toast.error).not.toHaveBeenCalledWith('Late booking failure');
    });
  });

  it('fetches waiting-for-approval bookings and renders matching status label', async () => {
    mockGet.mockResolvedValue({ data: { data: [booking] } });

    renderWithRouter(<BookingsPage />);
    expect(await screen.findByText('#BK-1001')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Waiting for Approval' }));

    await waitFor(() => {
      expect(mockGet).toHaveBeenCalledWith('/bookings/my-booking-groups?booking_status=waiting_for_approval');
    });
    expect(within(screen.getByText('#BK-1001').closest('tr') as HTMLElement).getByText('Waiting for Approval')).toBeInTheDocument();
  });
});
