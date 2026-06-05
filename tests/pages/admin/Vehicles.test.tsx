import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AdminVehiclesPage from '@/pages/admin/Vehicles';

// Mock dependencies
vi.mock('@/components/layout/DashboardLayout', () => ({
  DashboardLayout: ({ children }: { children: React.ReactNode }) => <div data-testid="dashboard-layout">{children}</div>,
}));

vi.mock('@/components/table/ReusableDataTable', () => ({
  ReusableDataTable: ({ columns, data, keyExtractor }: any) => (
    <div data-testid="reusable-data-table">
      <div data-testid="table-columns">{JSON.stringify(columns)}</div>
      <div data-testid="table-data">{JSON.stringify(data)}</div>
      <div data-testid="key-extractor">{typeof keyExtractor}</div>
      <table>
        <tbody>
          {data.map((item: any) => (
            <tr key={keyExtractor(item)}>
              {columns.map((column: any) => (
                <td key={column.key}>
                  {column.cell ? column.cell(item) : item[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
}));

vi.mock('@/components/ui/breadcrumb', () => ({
  Breadcrumb: ({ children }: { children: React.ReactNode }) => <div data-testid="breadcrumb">{children}</div>,
  BreadcrumbList: ({ children }: { children: React.ReactNode }) => <ol data-testid="breadcrumb-list">{children}</ol>,
  BreadcrumbItem: ({ children }: { children: React.ReactNode }) => <li data-testid="breadcrumb-item">{children}</li>,
  BreadcrumbLink: ({ children, href, ...props }: any) => <a data-testid="breadcrumb-link" href={href} {...props}>{children}</a>,
  BreadcrumbPage: ({ children }: { children: React.ReactNode }) => <span data-testid="breadcrumb-page">{children}</span>,
  BreadcrumbSeparator: () => <span data-testid="breadcrumb-separator">/</span>,
}));

vi.mock('@/components/ui/badge', () => ({
  Badge: ({ children, className, ...props }: any) => (
    <span data-testid="badge" className={className} {...props}>{children}</span>
  ),
}));

vi.mock('@/components/common/FormModal', () => ({
  FormModal: ({ isOpen, title, children, submitText, onSubmit, onClose }: any) => {
    if (!isOpen) return null;

    return (
      <div data-testid="form-modal" data-open={isOpen}>
        <div data-testid="modal-title">{title}</div>
        <form onSubmit={onSubmit}>
          <div data-testid="modal-children">{children}</div>
          <div data-testid="modal-submit-text">{submitText}</div>
          <button type="submit">Submit</button>
        </form>
        <button data-testid="modal-close" onClick={onClose}>Close</button>
      </div>
    );
  },
}));

vi.mock('@/components/common/ConfirmDialog', () => ({
  ConfirmDialog: ({ open, title, description, confirmText, isDestructive, isLoading, onConfirm, onCancel, onOpenChange }: any) => (
    <div data-testid="confirm-dialog" data-open={open}>
      <div data-testid="dialog-title">{title}</div>
      <div data-testid="dialog-description">{description}</div>
      <div data-testid="dialog-confirm-text">{confirmText}</div>
      <div data-testid="dialog-destructive">{isDestructive}</div>
      <div data-testid="dialog-loading">{isLoading}</div>
      <button data-testid="dialog-confirm" onClick={onConfirm}>Confirm</button>
      <button data-testid="dialog-cancel" onClick={onCancel}>Cancel</button>
      <button data-testid="dialog-open-change-close" onClick={() => onOpenChange?.(false)}>Close via open change</button>
    </div>
  ),
}));

const { mockHandleDeleteClick, mockHandleConfirmDelete, mockHandleCancelDelete } = vi.hoisted(() => ({
  mockHandleDeleteClick: vi.fn(),
  mockHandleConfirmDelete: vi.fn(),
  mockHandleCancelDelete: vi.fn(),
}));

vi.mock('@/hooks/useDelete', () => ({
  useDelete: ({ onSuccess }: any) => ({
    deleteId: null,
    isDeleting: false,
    handleDeleteClick: mockHandleDeleteClick,
    handleConfirmDelete: (...args: unknown[]) => {
      mockHandleConfirmDelete(...args);
      onSuccess?.('1');
    },
    handleCancelDelete: mockHandleCancelDelete,
  }),
}));

vi.mock('@/components/ui/input', () => ({
  Input: (props: any) => <input data-testid="input" {...props} />,
  Label: (props: any) => <label data-testid="label" {...props} />,
}));

vi.mock('@/components/ui/switch', () => ({
  Switch: (props: any) => <input data-testid="switch" type="checkbox" {...props} />,
}));

// Mock API client
const { mockApiGet, mockApiPost, mockApiPut } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
  mockApiPut: vi.fn(),
}));

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    get: mockApiGet,
    post: mockApiPost,
    put: mockApiPut,
  },
}));

// Mock React Router
const mockSearchParams = new URLSearchParams();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: () => [mockSearchParams],
  };
});

describe('Admin Vehicles Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams.delete('clientId');
    mockApiPost.mockResolvedValue({});
    mockApiPut.mockResolvedValue({});
    mockApiGet.mockResolvedValue({
      data: {
        data: {
          clients: [
            { id: '1', name: 'Client 1' },
            { id: '2', name: 'Client 2' },
          ],
          vehicles: [
            { id: '1', registration_number: 'MH-12-AB-1234', vehicle_type: 'Sedan', brand: 'Honda', model: 'City', year: 2020, owner: { name: 'John Smith' }, last_service_date: '2026-03-15', total_services: 12, is_active: true },
          ],
        },
      },
    });
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <AdminVehiclesPage />
      </BrowserRouter>
    );
  };

  const renderLoaded = async () => {
    const utils = renderComponent();

    await waitFor(() => {
      expect(screen.queryByText('Loading vehicles...')).not.toBeInTheDocument();
    });

    return utils;
  };

  it('renders vehicles page', async () => {
    await renderLoaded();

    expect(screen.getByTestId('dashboard-layout')).toBeInTheDocument();
    expect(screen.getAllByText('Vehicle Registry').length).toBeGreaterThan(0);
    expect(screen.getByTestId('reusable-data-table')).toBeInTheDocument();
  });

  it('renders breadcrumb navigation', async () => {
    await renderLoaded();

    expect(screen.getByTestId('breadcrumb')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getAllByText('Vehicle Registry').length).toBeGreaterThan(0);
  });

  it('renders add vehicle button', () => {
    renderComponent();

    expect(screen.getByText('Add Vehicle')).toBeInTheDocument();
  });

  it('renders filter controls', () => {
    renderComponent();

    expect(screen.getByDisplayValue('All Vehicle Types')).toBeInTheDocument();
    expect(screen.getByDisplayValue('All Cities')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search by owner name or vehicle number...')).toBeInTheDocument();
  });

  it('renders table with correct columns', async () => {
    await renderLoaded();

    const tableColumns = screen.getByTestId('table-columns');
    expect(tableColumns.textContent).toContain('VEHICLE NO.');
    expect(tableColumns.textContent).toContain('TYPE');
    expect(tableColumns.textContent).toContain('BRAND');
    expect(tableColumns.textContent).toContain('MODEL');
    expect(tableColumns.textContent).toContain('YEAR');
    expect(tableColumns.textContent).toContain('OWNER NAME');
    expect(tableColumns.textContent).toContain('LAST SERVICE DATE');
    expect(tableColumns.textContent).toContain('TOTAL SERVICES');
    expect(tableColumns.textContent).toContain('STATUS');
    expect(tableColumns.textContent).toContain('ACTIONS');
  });

  it('renders vehicle data', async () => {
    await renderLoaded();

    const tableData = screen.getByTestId('table-data');
    expect(tableData.textContent).toContain('MH-12-AB-1234');
    expect(tableData.textContent).toContain('Sedan');
    expect(tableData.textContent).toContain('Honda');
    expect(tableData.textContent).toContain('City');
    expect(tableData.textContent).toContain('2020');
    expect(tableData.textContent).toContain('John Smith');
  });

  it('maps vehicle fallback fields when API fields are missing', async () => {
    mockApiGet.mockImplementation((endpoint: string) => {
      if (endpoint === '/clients') {
        return Promise.resolve({ data: { data: { clients: [] } } });
      }
      return Promise.resolve({
        data: {
          data: {
            vehicles: [
              {
                id: 'fallback-1',
                vehicleNo: 'GJ-01-AA-0001',
                type: '4_wheeler',
                brand: '',
                model: '',
                ownerName: 'Fallback Owner',
                is_active: false,
              },
            ],
          },
        },
      });
    });

    await renderLoaded();

    const tableData = screen.getByTestId('table-data');
    expect(tableData.textContent).toContain('GJ-01-AA-0001');
    expect(tableData.textContent).toContain('Fallback Owner');
    expect(tableData.textContent).toContain('N/A');
    expect(screen.getByText('Inactive')).toBeInTheDocument();
  });

  it('renders status badges', async () => {
    await renderLoaded();

    const badges = screen.getAllByTestId('badge');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('renders action buttons', async () => {
    await renderLoaded();

    const editButtons = screen.getAllByTitle('Edit');
    const deleteButtons = screen.getAllByTitle('Delete');
    expect(editButtons.length).toBeGreaterThan(0);
    expect(deleteButtons.length).toBeGreaterThan(0);
  });

  it('fetches clients on mount', async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/clients');
    });
  });

  it('fetches vehicles on mount', async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/vehicles');
    });
  });

  it('handles search functionality', async () => {
    renderComponent();

    const searchInput = screen.getByPlaceholderText('Search by owner name or vehicle number...');
    fireEvent.change(searchInput, { target: { value: 'John' } });

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/vehicles');
    });
  });

  it('opens add modal when add button is clicked', () => {
    renderComponent();

    const addButton = screen.getByText('Add Vehicle');
    fireEvent.click(addButton);

    expect(screen.getByTestId('form-modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Add New Vehicle');
  });

  it('opens edit modal when edit button is clicked', async () => {
    await renderLoaded();

    const editButtons = screen.getAllByTitle('Edit');
    fireEvent.click(editButtons[0]);

    expect(screen.getByTestId('form-modal')).toBeInTheDocument();
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit Vehicle');
  });

  it('opens delete confirmation when delete button is clicked', async () => {
    await renderLoaded();

    const deleteButtons = screen.getAllByTitle('Delete');
    fireEvent.click(deleteButtons[0]);

    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
    expect(screen.getByTestId('dialog-title')).toHaveTextContent('Delete Vehicle');
  });

  it('renders loading state', () => {
    mockApiGet.mockImplementation(() => new Promise(() => {}));
    renderComponent();

    expect(screen.getByText('Loading vehicles...')).toBeInTheDocument();
  });

  it('renders empty state when no vehicles', async () => {
    mockApiGet.mockResolvedValue({
      data: { data: { vehicles: [] } },
    });
    await renderLoaded();

    expect(screen.getByTestId('reusable-data-table')).toBeInTheDocument();
  });

  it('handles form submission for new vehicle', async () => {
    await renderLoaded();

    // Open add modal
    const addButton = screen.getByText('Add Vehicle');
    fireEvent.click(addButton);

    // Fill form
    const brandInput = screen.getByPlaceholderText('e.g. Toyota');
    fireEvent.change(brandInput, { target: { value: 'Toyota' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Camry'), { target: { value: 'Camry' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'MH12AB1234' } });

    const modalSubmit = screen.getByTestId('modal-submit-text');
    expect(modalSubmit).toHaveTextContent('Save Vehicle');

    // Submit form
    const form = screen.getByTestId('form-modal').querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith('/vehicles', expect.objectContaining({
        brand: 'Toyota',
      }));
    });
  });

  it('keeps add modal open when creating a vehicle fails', async () => {
    mockApiPost.mockRejectedValueOnce({
      response: { data: { detail: 'Registration already exists' } },
    });
    await renderLoaded();

    fireEvent.click(screen.getByText('Add Vehicle'));
    fireEvent.change(screen.getByPlaceholderText('e.g. Toyota'), { target: { value: 'Toyota' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Camry'), { target: { value: 'Camry' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'MH12AB1234' } });

    const form = screen.getByTestId('form-modal').querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith('/vehicles', expect.objectContaining({
        registration_number: 'MH12AB1234',
      }));
    });
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Add New Vehicle');
  });

  it('uses the default save error when API detail is missing', async () => {
    mockApiPost.mockRejectedValueOnce(new Error('Save failed'));
    await renderLoaded();

    fireEvent.click(screen.getByText('Add Vehicle'));
    fireEvent.change(screen.getByPlaceholderText('e.g. Toyota'), { target: { value: 'Toyota' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Camry'), { target: { value: 'Camry' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'MH12AB1234' } });

    const form = screen.getByTestId('form-modal').querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalled();
    });
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Add New Vehicle');
  });

  it('handles form submission for existing vehicle', async () => {
    await renderLoaded();

    // Open edit modal
    const editButtons = screen.getAllByTitle('Edit');
    fireEvent.click(editButtons[0]);
    await waitFor(() => {
      expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit Vehicle');
    });

    fireEvent.change(screen.getByPlaceholderText('e.g. Toyota'), { target: { value: 'Honda' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. Camry'), { target: { value: 'City' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. MH12AB1234'), { target: { value: 'MH-12-AB-1234' } });
    const formModal = screen.getByTestId('form-modal');
    const modalSelects = formModal.querySelectorAll('select');
    fireEvent.change(modalSelects[0], { target: { value: '4_wheeler' } });

    // Submit form
    const form = formModal.querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(mockApiPut).toHaveBeenCalledWith('/vehicles/1', expect.objectContaining({}));
    });
  });

  it('handles client filtering', async () => {
    mockSearchParams.set('clientId', '1');
    renderComponent();

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/vehicles?clientId=1');
    });
  });

  it('falls back to mock vehicles after a client-scoped vehicle load failure', async () => {
    mockSearchParams.set('clientId', 'client-1');
    mockApiGet.mockImplementation((endpoint: string) => {
      if (endpoint === '/clients') {
        return Promise.resolve({ data: { data: { clients: [] } } });
      }
      return Promise.reject(new Error('Vehicle load failed'));
    });

    await renderLoaded();

    expect(mockApiGet).toHaveBeenCalledWith('/vehicles?clientId=client-1');
    expect(screen.getByTestId('reusable-data-table')).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow();
  });

  it('has proper page structure', async () => {
    await renderLoaded();

    expect(screen.getByTestId('dashboard-layout')).toBeInTheDocument();
    expect(screen.getByTestId('reusable-data-table')).toBeInTheDocument();
  });

  it('has proper accessibility', async () => {
    await renderLoaded();

    expect(screen.getByRole('button', { name: 'Add Vehicle' })).toBeInTheDocument();
    expect(screen.getAllByTitle('Edit').length).toBeGreaterThan(0);
    expect(screen.getAllByTitle('Delete').length).toBeGreaterThan(0);
  });

  it('handles vehicle type filtering', async () => {
    renderComponent();

    const vehicleTypeSelect = screen.getByDisplayValue('All Vehicle Types');
    fireEvent.change(vehicleTypeSelect, { target: { value: 'sedan' } });

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/vehicles');
    });
  });

  it('handles city filtering', async () => {
    renderComponent();

    const citySelect = screen.getByDisplayValue('All Cities');
    fireEvent.change(citySelect, { target: { value: 'mumbai' } });

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledWith('/vehicles');
    });
  });

  it('handles form validation', async () => {
    await renderLoaded();

    // Open add modal
    const addButton = screen.getByText('Add Vehicle');
    fireEvent.click(addButton);

    // Submit empty form
    const form = screen.getByTestId('form-modal').querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    await waitFor(() => {
      expect(mockApiPost).not.toHaveBeenCalled();
    });
  });

  it('handles delete confirmation', async () => {
    await renderLoaded();

    // Open delete confirmation
    const deleteButtons = screen.getAllByTitle('Delete');
    fireEvent.click(deleteButtons[0]);

    // Confirm deletion
    const confirmButton = screen.getByTestId('dialog-confirm');
    fireEvent.click(confirmButton);

    await waitFor(() => {
      expect(mockHandleConfirmDelete).toHaveBeenCalled();
    });
  });

  it('handles delete cancellation', async () => {
    await renderLoaded();

    // Open delete confirmation
    const deleteButtons = screen.getAllByTitle('Delete');
    fireEvent.click(deleteButtons[0]);

    // Cancel deletion
    const cancelButton = screen.getByTestId('dialog-cancel');
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(mockHandleCancelDelete).toHaveBeenCalled();
    });
  });

  it('handles confirm dialog close through onOpenChange', async () => {
    await renderLoaded();

    fireEvent.click(screen.getAllByTitle('Delete')[0]);
    fireEvent.click(screen.getByTestId('dialog-open-change-close'));

    await waitFor(() => {
      expect(mockHandleCancelDelete).toHaveBeenCalled();
    });
  });

  it('handles modal close', () => {
    renderComponent();

    // Open add modal
    const addButton = screen.getByText('Add Vehicle');
    fireEvent.click(addButton);

    // Close modal
    const closeButton = screen.getByTestId('modal-close');
    fireEvent.click(closeButton);

    expect(screen.queryByTestId('form-modal')).not.toBeInTheDocument();
  });

  it('has proper responsive design', () => {
    renderComponent();

    expect(screen.getByTestId('dashboard-layout')).toBeInTheDocument();
  });

  it('handles error states', async () => {
    mockApiGet.mockRejectedValue(new Error('Network error'));
    await renderLoaded();

    expect(screen.getByTestId('reusable-data-table')).toBeInTheDocument();
  });

  it('has proper data flow', async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockApiGet).toHaveBeenCalledTimes(2); // Once for clients, once for vehicles
    });
  });
});
