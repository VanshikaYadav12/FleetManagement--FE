import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import VehiclesPage from '@/pages/clients/Vehicles';
import { toast } from 'react-hot-toast';

const mockGet = vi.fn();
const mockPost = vi.fn();
const mockPut = vi.fn();
const mockDelete = vi.fn();
const mockNavigate = vi.fn();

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
    useNavigate: () => mockNavigate,
  };
});

vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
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

const vehicle = {
  id: 'vehicle-1',
  brand: 'Toyota',
  model: 'Camry',
  registration_number: 'MH12AB1234',
  vehicle_type: '4_wheeler',
  fuel_type: 'petrol',
  created_at: '2026-01-15T10:00:00.000Z',
  current_status: 'pending',
};

describe('VehiclesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { data: [] } });
    mockPost.mockResolvedValue({});
    mockPut.mockResolvedValue({});
    mockDelete.mockResolvedValue({});
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<VehiclesPage />)).not.toThrow();
  });

  it('renders client layout', () => {
    renderWithRouter(<VehiclesPage />);
    expect(screen.getByRole('heading', { name: 'Vehicle Management' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<VehiclesPage />);
    
    // Check that the main container exists
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders vehicles management interface', async () => {
    renderWithRouter(<VehiclesPage />);
    
    expect(screen.getByPlaceholderText('Search by owner name or vehicle number...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add vehicle/i })).toBeInTheDocument();
    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('/vehicles/'));
  });

  it('has correct routing setup', () => {
    renderWithRouter(<VehiclesPage />);
    
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  });

  it('renders loaded vehicles and formats row values', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);

    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();
    expect(screen.getByText('Toyota')).toBeInTheDocument();
    expect(screen.getByText('Camry')).toBeInTheDocument();
    expect(screen.getByText('petrol')).toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeChecked();
  });

  it('parses vehicles from supported API response shapes', async () => {
    mockGet.mockResolvedValueOnce({ data: [vehicle] });
    const { unmount } = renderWithRouter(<VehiclesPage />);

    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();
    unmount();

    mockGet.mockResolvedValueOnce({ data: { data: { vehicles: [{ ...vehicle, id: 'vehicle-2', registration_number: 'DL01CD5678' }] } } });
    renderWithRouter(<VehiclesPage />);

    expect(await screen.findByText('DL01CD5678')).toBeInTheDocument();
  });

  it('parses top-level vehicles and filters by type and fuel', async () => {
    mockGet.mockResolvedValueOnce({
      data: {
        vehicles: [
          {
            ...vehicle,
            id: 'vehicle-raw',
            registration_number: 'RJ14EF1111',
            vehicle_type: 'scooter',
            fuel_type: 'cng',
          },
        ],
      },
    });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('RJ14EF1111')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: /all vehicle types/i }));
    fireEvent.click((await screen.findAllByText('scooter')).at(-1) as HTMLElement);
    expect(screen.getByRole('button', { name: /scooter/i })).toBeInTheDocument();
    expect(screen.getByText('RJ14EF1111')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: /all fuel types/i }));
    fireEvent.click((await screen.findAllByText('cng')).at(-1) as HTMLElement);
    expect(screen.getByRole('button', { name: /cng/i })).toBeInTheDocument();
    expect(screen.getByText('RJ14EF1111')).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: /scooter/i }));
    fireEvent.click((await screen.findAllByText('All Vehicle Types')).at(-1) as HTMLElement);
    expect(screen.getByRole('button', { name: /all vehicle types/i })).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole('button', { name: /cng/i }));
    fireEvent.click((await screen.findAllByText('All Fuel Types')).at(-1) as HTMLElement);
    expect(screen.getByRole('button', { name: /all fuel types/i })).toBeInTheDocument();
  });

  it('renders fallback row and detail values for sparse vehicles', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: [
          {
            id: 'sparse-vehicle',
            brand: '',
            model: '',
            registration_number: '',
            current_status: null,
          },
        ],
      },
    });

    const { container } = renderWithRouter(<VehiclesPage />);
    await waitFor(() => {
      expect(container.querySelector('tbody tr')).toBeInTheDocument();
    });

    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    const row = container.querySelector('tbody tr') as HTMLElement;
    fireEvent.pointerDown(within(row).getAllByRole('button')[2]);
    fireEvent.click(await screen.findByText('View'));

    expect(await screen.findByText('Vehicle Details')).toBeInTheDocument();
    expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByText('Vehicle Details')).not.toBeInTheDocument();
    });
  });

  it('filters vehicles by search text and shows filter empty state', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search by owner name or vehicle number...'), {
      target: { value: 'Honda' },
    });

    expect(screen.getByText('No vehicles match your filters')).toBeInTheDocument();
  });

  it('validates required add vehicle fields', async () => {
    renderWithRouter(<VehiclesPage />);

    fireEvent.click(screen.getByRole('button', { name: /add vehicle/i }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Add Vehicle' }));

    expect(await screen.findByText('Brand is required')).toBeInTheDocument();
    expect(screen.getByText('Model is required')).toBeInTheDocument();
    expect(screen.getByText('Registration number is required')).toBeInTheDocument();
    expect(mockPost).not.toHaveBeenCalled();
  });

  it('adds a vehicle and refreshes the list', async () => {
    renderWithRouter(<VehiclesPage />);

    fireEvent.click(screen.getByRole('button', { name: /add vehicle/i }));
    const dialog = screen.getByRole('dialog');

    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Toyota'), { target: { value: ' Honda ' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Camry'), { target: { value: ' City ' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'gj01ab9999' } });
    fireEvent.change(within(dialog).getByDisplayValue('Select vehicle type'), { target: { value: '4_wheeler' } });
    fireEvent.change(within(dialog).getByDisplayValue('Select fuel type'), { target: { value: 'diesel' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Vehicle' }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/vehicles/', {
        brand: 'Honda',
        model: 'City',
        registration_number: 'GJ01AB9999',
        vehicle_type: '4_wheeler',
        fuel_type: 'diesel',
      });
    });
    expect(mockGet).toHaveBeenCalledTimes(2);
  });

  it('shows an error when adding a vehicle fails', async () => {
    mockPost.mockRejectedValueOnce({
      response: { data: { message: 'Duplicate registration' } },
    });

    renderWithRouter(<VehiclesPage />);

    fireEvent.click(screen.getByRole('button', { name: /add vehicle/i }));
    const dialog = screen.getByRole('dialog');

    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Toyota'), { target: { value: 'Honda' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Camry'), { target: { value: 'City' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'GJ01AB9999' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Vehicle' }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalled();
    });
    expect(screen.getByRole('dialog')).toHaveTextContent('Add Vehicle');
  });

  it('uses default toast messages for failed vehicle operations without API messages', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockPost.mockRejectedValueOnce(new Error('Create failed'));
    mockPut.mockRejectedValueOnce(new Error('Status failed'));

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /add vehicle/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Toyota'), { target: { value: 'Honda' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Camry'), { target: { value: 'City' } });
    fireEvent.change(within(dialog).getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'GJ01AB9999' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add Vehicle' }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to add vehicle');
    });

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    fireEvent.click(await screen.findByRole('switch'));
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to update vehicle status');
    });
  });

  it('edits an existing vehicle', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Edit'));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByDisplayValue('Toyota'), { target: { value: 'Honda' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/vehicles/vehicle-1/', expect.objectContaining({
        brand: 'Honda',
      }));
    });
  });

  it('validates and handles edit failures', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockPut.mockRejectedValueOnce({
      response: { data: { message: 'Update failed' } },
    });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Edit'));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByDisplayValue('Toyota'), { target: { value: '' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }));
    expect(await screen.findByText('Brand is required')).toBeInTheDocument();

    fireEvent.change(within(dialog).getByPlaceholderText('e.g. Toyota'), { target: { value: 'Honda' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/vehicles/vehicle-1/', expect.objectContaining({ brand: 'Honda' }));
    });
    expect(screen.getByRole('dialog')).toHaveTextContent('Edit Vehicle');
  });

  it('uses default edit error and closes edit modal through cancel', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockPut.mockRejectedValueOnce(new Error('Update failed'));

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Edit'));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByDisplayValue('Toyota'), { target: { value: 'Honda' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to update vehicle');
    });

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByText('Edit Vehicle')).not.toBeInTheDocument();
    });
  });

  it('opens view details and can continue into edit mode', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);
    const row = (await screen.findByText('MH12AB1234')).closest('tr') as HTMLElement;
    const buttons = within(row).getAllByRole('button');
    fireEvent.pointerDown(buttons[2]);
    fireEvent.click(await screen.findByText('View'));

    expect(await screen.findByText('Vehicle Details')).toBeInTheDocument();
    expect(screen.getByText('Registration No.')).toBeInTheDocument();
    fireEvent.submit(screen.getByRole('form', { name: 'Vehicle Details' }));

    expect(await screen.findByText('Edit Vehicle')).toBeInTheDocument();
  });

  it('navigates to vehicle service history from the row menu', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);
    const row = (await screen.findByText('MH12AB1234')).closest('tr') as HTMLElement;
    fireEvent.pointerDown(within(row).getAllByRole('button')[2]);
    fireEvent.click(await screen.findByText('Service History'));

    expect(mockNavigate).toHaveBeenCalledWith('/client/service-history/vehicle-1');
  });

  it('activates an on-hold vehicle successfully', async () => {
    mockGet.mockResolvedValue({
      data: {
        data: [
          {
            ...vehicle,
            current_status: 'on_hold',
          },
        ],
      },
    });

    renderWithRouter(<VehiclesPage />);
    const statusSwitch = await screen.findByRole('switch');
    expect(statusSwitch).not.toBeChecked();
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/vehicles/vehicle-1/', { current_status: 'pending' });
    });
    expect(statusSwitch).toBeChecked();
  });

  it('toggles status and rolls back when the API call fails', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockPut.mockRejectedValueOnce({
      response: { data: { message: 'Cannot update status' } },
    });

    renderWithRouter(<VehiclesPage />);
    const statusSwitch = await screen.findByRole('switch');
    fireEvent.click(statusSwitch);

    await waitFor(() => {
      expect(mockPut).toHaveBeenCalledWith('/vehicles/vehicle-1/', { current_status: 'on_hold' });
    });
    expect(statusSwitch).toBeChecked();
  });

  it('deletes a vehicle after confirmation', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Delete'));
    expect(screen.getByText(/are you sure you want to remove/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith('/vehicles/vehicle-1');
    });
  });

  it('cancels and handles failed vehicle deletion', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockDelete.mockRejectedValueOnce({
      response: { data: { message: 'Delete failed' } },
    });

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Delete'));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.queryByText(/are you sure you want to remove/i)).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Delete'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await waitFor(() => {
      expect(mockDelete).toHaveBeenCalledWith('/vehicles/vehicle-1');
    });
    expect(screen.getByText(/are you sure you want to remove/i)).toBeInTheDocument();
  });

  it('uses default delete error and closes delete dialog through dialog close', async () => {
    mockGet.mockResolvedValue({ data: { data: [vehicle] } });
    mockDelete.mockRejectedValueOnce(new Error('Delete failed'));

    renderWithRouter(<VehiclesPage />);
    expect(await screen.findByText('MH12AB1234')).toBeInTheDocument();

    fireEvent.click(screen.getByTitle('Delete'));
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Failed to delete vehicle');
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Close' })[0]);
    await waitFor(() => {
      expect(screen.queryByText(/are you sure you want to remove/i)).not.toBeInTheDocument();
    });
  });

  it('shows an error when loading vehicles fails', async () => {
    mockGet.mockRejectedValue(new Error('Network failed'));

    renderWithRouter(<VehiclesPage />);

    expect(await screen.findByText('No vehicles added yet')).toBeInTheDocument();
  });
});
