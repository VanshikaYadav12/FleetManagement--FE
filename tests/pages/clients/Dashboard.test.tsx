import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ClientDashboard from '@/pages/clients/Dashboard';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { DashboardCharts } from '@/components/dashboard/DashboardCharts';
import { JobStatusChart } from '@/components/dashboard/JobStatusChart';
import { JobLocationsCard } from '@/components/dashboard/JobLocationsCard';
import { RecentJobsTable } from '@/components/dashboard/RecentJobsTable';

// Mock the child components
vi.mock('@/components/dashboard/StatsCard', () => ({
  StatsCard: vi.fn(({ title, value, iconBgColor, iconColor }) => (
    <div data-testid="stats-card" data-title={title} data-value={value}>
      <div className={iconBgColor}>
        <div className={iconColor} />
      </div>
      <div>{title}: {value}</div>
    </div>
  )),
}));

vi.mock('@/components/dashboard/DashboardCharts', () => ({
  DashboardCharts: () => <div data-testid="dashboard-charts">Charts Component</div>,
}));

vi.mock('@/components/dashboard/JobStatusChart', () => ({
  JobStatusChart: () => <div data-testid="job-status-chart">Job Status Chart</div>,
}));

vi.mock('@/components/dashboard/JobLocationsCard', () => ({
  JobLocationsCard: () => <div data-testid="job-locations-card">Job Locations Card</div>,
}));

vi.mock('@/components/dashboard/RecentJobsTable', () => ({
  RecentJobsTable: () => <div data-testid="recent-jobs-table">Recent Jobs Table</div>,
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {component}
    </MemoryRouter>
  );
};

describe('ClientDashboard', () => {
  it('renders dashboard layout correctly', () => {
    renderWithRouter(<ClientDashboard />);
    
    expect(screen.getByTestId('dashboard-charts')).toBeInTheDocument();
    expect(screen.getByTestId('job-status-chart')).toBeInTheDocument();
    expect(screen.getByTestId('job-locations-card')).toBeInTheDocument();
    expect(screen.getByTestId('recent-jobs-table')).toBeInTheDocument();
  });

  it('renders all stats cards with correct props', () => {
    renderWithRouter(<ClientDashboard />);
    
    const statsCards = screen.getAllByTestId('stats-card');
    expect(statsCards).toHaveLength(6);
    
    // Check Active Jobs card
    const activeJobsCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Active Jobs'
    );
    expect(activeJobsCard).toBeInTheDocument();
    expect(activeJobsCard?.getAttribute('data-value')).toBe('135');
    
    // Check Completed Jobs card
    const completedJobsCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Completed Jobs'
    );
    expect(completedJobsCard).toBeInTheDocument();
    expect(completedJobsCard?.getAttribute('data-value')).toBe('1,234');
    
    // Check Active Workshops card
    const activeWorkshopsCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Active Workshops'
    );
    expect(activeWorkshopsCard).toBeInTheDocument();
    expect(activeWorkshopsCard?.getAttribute('data-value')).toBe('156');
    
    // Check Total Clients card
    const totalClientsCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Total Clients'
    );
    expect(totalClientsCard).toBeInTheDocument();
    expect(totalClientsCard?.getAttribute('data-value')).toBe('842');
    
    // Check Pickup Pending card
    const pickupPendingCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Pickup Pending'
    );
    expect(pickupPendingCard).toBeInTheDocument();
    expect(pickupPendingCard?.getAttribute('data-value')).toBe('25');
    
    // Check Monthly Revenue card
    const monthlyRevenueCard = statsCards.find(card => 
      card.getAttribute('data-title') === 'Monthly Revenue'
    );
    expect(monthlyRevenueCard).toBeInTheDocument();
    expect(monthlyRevenueCard?.getAttribute('data-value')).toBe('₹71,000');
  });

  it('renders dashboard components in correct layout', () => {
    const { container } = renderWithRouter(<ClientDashboard />);
    
    const dashboard = container.firstChild as HTMLElement;
    expect(dashboard).toHaveClass('flex', 'flex-col', 'gap-6');
    
    // Check that components are rendered in the correct order
    const statsRow = dashboard.children[0] as HTMLElement;
    expect(statsRow).toHaveClass('grid', 'grid-cols-1', 'md:grid-cols-2', 'lg:grid-cols-3', 'xl:grid-cols-6', 'gap-4');
    
    const chartsComponent = dashboard.children[1] as HTMLElement;
    expect(chartsComponent).toBeInTheDocument();
    
    const statusAndLocationRow = dashboard.children[2] as HTMLElement;
    expect(statusAndLocationRow).toHaveClass('grid', 'grid-cols-1', 'lg:grid-cols-2', 'gap-6', 'mb-6');
    
    const recentJobsTable = dashboard.children[3] as HTMLElement;
    expect(recentJobsTable).toBeInTheDocument();
  });

  it('has correct responsive grid layout for stats', () => {
    const { container } = renderWithRouter(<ClientDashboard />);
    
    const statsRow = container.querySelector('.grid');
    expect(statsRow).toHaveClass('grid-cols-1');
    expect(statsRow).toHaveClass('md:grid-cols-2');
    expect(statsRow).toHaveClass('lg:grid-cols-3');
    expect(statsRow).toHaveClass('xl:grid-cols-6');
  });

  it('has correct responsive layout for charts and status sections', () => {
    const { container } = renderWithRouter(<ClientDashboard />);
    
    const statusRow = container.querySelector('.lg\\:grid-cols-2');
    expect(statusRow).toHaveClass('grid-cols-1');
    expect(statusRow).toHaveClass('lg:grid-cols-2');
  });

  it('renders StatsCard components with correct imports', () => {
    expect(StatsCard).toBeDefined();
    expect(DashboardCharts).toBeDefined();
    expect(JobStatusChart).toBeDefined();
    expect(JobLocationsCard).toBeDefined();
    expect(RecentJobsTable).toBeDefined();
  });

  it('renders without crashing', () => {
    expect(() => renderWithRouter(<ClientDashboard />)).not.toThrow();
  });

  it('has proper semantic structure', () => {
    const { container } = renderWithRouter(<ClientDashboard />);
    
    // Check that main container exists
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
    
    // Check that all expected sections are present
    expect(container.querySelector('[data-testid="stats-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="dashboard-charts"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="job-status-chart"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="job-locations-card"]')).toBeInTheDocument();
    expect(container.querySelector('[data-testid="recent-jobs-table"]')).toBeInTheDocument();
  });
});
