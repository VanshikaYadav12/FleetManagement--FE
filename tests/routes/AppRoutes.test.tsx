import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Outlet } from 'react-router-dom';
import AppRoutes from '@/routes/AppRoutes';

// Mock components
vi.mock('@/pages/homepage/Homepage', () => ({
  default: () => <div data-testid="homepage">Homepage</div>,
}));

vi.mock('@/pages/admin/Login', () => ({
  default: () => <div data-testid="admin-login">Admin Login</div>,
}));

vi.mock('@/pages/Login', () => ({
  default: () => <div data-testid="client-login">Client Login</div>,
}));

vi.mock('@/components/layout/ClientLayout', () => ({
  default: () => (
    <div data-testid="client-layout">
      <Outlet />
    </div>
  ),
}));

vi.mock('@/pages/workshop/WorkshopLogin', () => ({
  default: () => <div data-testid="workshop-login">Workshop Login</div>,
}));

vi.mock('@/pages/admin/Dashboard', () => ({
  default: () => <div data-testid="admin-dashboard">Admin Dashboard</div>,
}));

vi.mock('@/pages/clients/Dashboard', () => ({
  default: () => <div data-testid="client-dashboard">Client Dashboard</div>,
}));

vi.mock('@/pages/workshop/Dashboard', () => ({
  default: () => <div data-testid="workshop-dashboard">Workshop Dashboard</div>,
}));

vi.mock('@/pages/admin/Clients', () => ({
  default: () => <div data-testid="admin-clients">Admin Clients</div>,
}));

vi.mock('@/pages/admin/Vehicles', () => ({
  default: () => <div data-testid="admin-vehicles">Admin Vehicles</div>,
}));

vi.mock('@/pages/admin/workshop/Workshop', () => ({
  default: () => <div data-testid="admin-workshops">Admin Workshops</div>,
}));

vi.mock('@/pages/clients/Vehicles', () => ({
  default: () => <div data-testid="client-vehicles">Client Vehicles</div>,
}));

vi.mock('@/pages/clients/ServiceHistory', () => ({
  default: () => <div data-testid="client-service-history">Client Service History</div>,
}));

vi.mock('@/pages/clients/Bookings', () => ({
  default: () => <div data-testid="client-bookings">Client Bookings</div>,
}));

vi.mock('@/pages/workshop/job-management/JobManagement', () => ({
  default: () => <div data-testid="job-management">Job Management</div>,
}));

vi.mock('@/pages/workshop/service-management/ServiceManagement', () => ({
  default: () => <div data-testid="service-management">Service Management</div>,
}));

vi.mock('@/pages/admin/NotFound', () => ({
  default: () => <div data-testid="admin-not-found">Admin Not Found</div>,
}));

vi.mock('@/routes/ProtectedRoute', () => ({
  default: () => (
    <div data-testid="protected-route">
      <Outlet />
    </div>
  ),
}));

describe('AppRoutes', () => {
  it('renders without crashing', () => {
    expect(() => render(
      <MemoryRouter>
        <AppRoutes />
      </MemoryRouter>
    )).not.toThrow();
  });

  it('renders homepage for root path', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('homepage')).toBeInTheDocument();
  });

  it('renders admin login for /admin/login', () => {
    render(
      <MemoryRouter initialEntries={['/admin/login']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-login')).toBeInTheDocument();
  });

  it('renders client login for /client/login', () => {
    render(
      <MemoryRouter initialEntries={['/client/login']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('client-login')).toBeInTheDocument();
  });

  it('renders workshop login for /workshop/login', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/login']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('workshop-login')).toBeInTheDocument();
  });

  it('renders admin dashboard for /admin/dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-dashboard')).toBeInTheDocument();
  });

  it('renders client dashboard for /client/dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/client/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('client-dashboard')).toBeInTheDocument();
  });

  it('renders workshop dashboard for /workshop/dashboard', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('workshop-dashboard')).toBeInTheDocument();
  });

  it('renders admin clients for /admin/clients', () => {
    render(
      <MemoryRouter initialEntries={['/admin/clients']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-clients')).toBeInTheDocument();
  });

  it('renders admin vehicles for /admin/vehicles', () => {
    render(
      <MemoryRouter initialEntries={['/admin/vehicles']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-vehicles')).toBeInTheDocument();
  });

  it('renders admin workshops for /admin/workshops', () => {
    render(
      <MemoryRouter initialEntries={['/admin/workshops']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-workshops')).toBeInTheDocument();
  });

  it('renders client vehicles for /client/vehicles', () => {
    render(
      <MemoryRouter initialEntries={['/client/vehicles']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('client-vehicles')).toBeInTheDocument();
  });

  it('renders client service history for /client/service-history', () => {
    render(
      <MemoryRouter initialEntries={['/client/service-history']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('client-service-history')).toBeInTheDocument();
  });

  it('renders client bookings for /client/bookings', () => {
    render(
      <MemoryRouter initialEntries={['/client/bookings']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('client-bookings')).toBeInTheDocument();
  });

  it('renders job management for /workshop/job-management', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/job-management']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('job-management')).toBeInTheDocument();
  });

  it('renders service management for /workshop/service-management', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/service-management']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('service-management')).toBeInTheDocument();
  });

  it('wraps admin routes with protected route', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getAllByTestId('protected-route').length).toBeGreaterThan(0);
    expect(screen.getByTestId('admin-dashboard')).toBeInTheDocument();
  });

  it('wraps client routes with protected route', () => {
    render(
      <MemoryRouter initialEntries={['/client/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getAllByTestId('protected-route').length).toBeGreaterThan(0);
    expect(screen.getByTestId('client-dashboard')).toBeInTheDocument();
  });

  it('wraps workshop routes with protected route', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/dashboard']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getAllByTestId('protected-route').length).toBeGreaterThan(0);
    expect(screen.getByTestId('workshop-dashboard')).toBeInTheDocument();
  });

  it('renders 404 for unknown admin route', () => {
    render(
      <MemoryRouter initialEntries={['/admin/unknown']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-not-found')).toBeInTheDocument();
  });

  it('renders 404 for unknown client route', () => {
    render(
      <MemoryRouter initialEntries={['/client/unknown']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-not-found')).toBeInTheDocument();
  });

  it('renders 404 for unknown workshop route', () => {
    render(
      <MemoryRouter initialEntries={['/workshop/unknown']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-not-found')).toBeInTheDocument();
  });

  it('renders 404 for unknown route', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-not-found')).toBeInTheDocument();
  });

  it('has correct route structure', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('homepage')).toBeInTheDocument();
  });

  it('handles nested client routes', () => {
    render(
      <MemoryRouter initialEntries={['/client']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    // Should render the client layout with nested routes
    expect(screen.getByTestId('protected-route')).toBeInTheDocument();
  });

  it('handles route parameters correctly', () => {
    render(
      <MemoryRouter initialEntries={['/client/vehicles/123']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-not-found')).toBeInTheDocument();
  });

  it('has proper route hierarchy', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    // Check that all route components are available
    expect(screen.getByTestId('homepage')).toBeInTheDocument();
  });

  it('maintains route state correctly', () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('homepage')).toBeInTheDocument();
    
    // Rerender with different route
    rerender(
      <MemoryRouter key="admin-login" initialEntries={['/admin/login']}>
        <AppRoutes />
      </MemoryRouter>
    );
    
    expect(screen.getByTestId('admin-login')).toBeInTheDocument();
    expect(screen.queryByTestId('homepage')).not.toBeInTheDocument();
  });
});
