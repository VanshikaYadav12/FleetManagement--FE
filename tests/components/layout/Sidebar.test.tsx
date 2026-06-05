import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock useLocation
const mockLocation = { pathname: '/admin/dashboard' };
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useLocation: () => mockLocation,
  };
});

describe('Sidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue('aggregator');
    mockLocation.pathname = '/admin/dashboard';
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );
  };

  it('renders sidebar component', () => {
    renderComponent();
    expect(screen.getByText('VehicleServicing')).toBeInTheDocument();
    expect(screen.getByText('VS')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('renders admin navigation items', () => {
    localStorageMock.getItem.mockReturnValue('aggregator');
    renderComponent();

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Service Requests')).toBeInTheDocument();
    expect(screen.getByText('Job Cards')).toBeInTheDocument();
    expect(screen.getByText('Workshops')).toBeInTheDocument();
    expect(screen.getByText('Clients')).toBeInTheDocument();
    expect(screen.getByText('Vehicles')).toBeInTheDocument();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('renders workshop navigation items', () => {
    localStorageMock.getItem.mockReturnValue('workshop');
    mockLocation.pathname = '/workshop/dashboard';
    renderComponent();

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Service Management')).toBeInTheDocument();
    expect(screen.getByText('Book Service Module')).toBeInTheDocument();
    expect(screen.getByText('Job Management')).toBeInTheDocument();
    expect(screen.getByText('Diagnosis and estimate module')).toBeInTheDocument();
    expect(screen.getByText('Warranty Management')).toBeInTheDocument();
    expect(screen.getByText('Tracking')).toBeInTheDocument();
    expect(screen.getByText('Generate and Send Quote Module')).toBeInTheDocument();
    expect(screen.getByText('Notification')).toBeInTheDocument();
    expect(screen.getByText('Reports and Analytics')).toBeInTheDocument();
  });

  it('renders client navigation items', () => {
    localStorageMock.getItem.mockReturnValue('client');
    mockLocation.pathname = '/client/dashboard';
    renderComponent();

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Vehicle management')).toBeInTheDocument();
    expect(screen.getByText('Due Maintenance')).toBeInTheDocument();
    expect(screen.getByText('Issue Listing')).toBeInTheDocument();
    expect(screen.getByText('Raise Service')).toBeInTheDocument();
    expect(screen.getByText('My Bookings')).toBeInTheDocument();
    expect(screen.getByText('Billings and Reports')).toBeInTheDocument();
    expect(screen.getByText('Service History')).toBeInTheDocument();
    expect(screen.getByText('Reports and Analytics')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
  });

  it('highlights active navigation item', () => {
    mockLocation.pathname = '/admin/dashboard';
    renderComponent();

    const activeLink = screen.getByText('Dashboard').closest('a');
    expect(activeLink).toHaveClass('bg-[#4f00ff]', 'text-white');
  });

  it('shows inactive navigation items correctly', () => {
    mockLocation.pathname = '/admin/dashboard';
    renderComponent();

    const inactiveLink = screen.getByText('Settings').closest('a');
    expect(inactiveLink).toHaveClass('text-gray-400');
  });

  it('renders logo section', () => {
    renderComponent();

    const logoText = screen.getByText('VS');
    expect(logoText).toBeInTheDocument();
  });

  it('renders all navigation links as clickable', () => {
    localStorageMock.getItem.mockReturnValue('aggregator');
    renderComponent();

    const dashboardLink = screen.getByText('Dashboard').closest('a');
    expect(dashboardLink).toHaveAttribute('href', '/admin/dashboard');
  });

  it('has correct logout link for admin', () => {
    localStorageMock.getItem.mockReturnValue('aggregator');
    renderComponent();

    const logoutLink = screen.getByText('Logout').closest('a');
    expect(logoutLink).toHaveAttribute('href', '/admin/login');
  });

  it('handles logout click', () => {
    renderComponent();

    const logoutLink = screen.getByText('Logout').closest('a');
    fireEvent.click(logoutLink!);

    expect(localStorageMock.removeItem).toHaveBeenCalledWith('access_token');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('refresh_token');
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('role');
  });

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow();
  });

  it('has correct sidebar structure', () => {
    renderComponent();

    // Check for aside element (sidebar container)
    const { container } = renderComponent();
    const aside = container.querySelector('aside');
    expect(aside).toBeInTheDocument();
  });

  it('renders navigation icons', () => {
    renderComponent();

    // Check for SVG icons in the sidebar
    const { container } = renderComponent();
    const icons = container.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);
  });

  it('has proper semantic structure', () => {
    renderComponent();

    // Check for nav element
    const { container } = renderComponent();
    const nav = container.querySelector('nav');
    expect(nav).toBeInTheDocument();
  });

  it('renders correct links for different roles', () => {
    // Admin role
    localStorageMock.getItem.mockReturnValue('aggregator');
    const { unmount } = renderComponent();
    expect(screen.getByText('Service Requests')).toBeInTheDocument();
    unmount();

    // Workshop role
    localStorageMock.getItem.mockReturnValue('workshop');
    mockLocation.pathname = '/workshop/dashboard';
    const { unmount: unmount2 } = render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );
    expect(screen.getByText('Service Management')).toBeInTheDocument();
    unmount2();

    // Client role
    localStorageMock.getItem.mockReturnValue('client');
    mockLocation.pathname = '/client/dashboard';
    render(
      <BrowserRouter>
        <Sidebar />
      </BrowserRouter>
    );
    expect(screen.getByText('Vehicle management')).toBeInTheDocument();
  });
});
