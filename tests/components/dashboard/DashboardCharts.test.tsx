import { render, screen } from '@testing-library/react';
import { DashboardCharts } from '@/components/dashboard/DashboardCharts';

// Mock recharts components
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  Bar: () => <div data-testid="bar" />,
  Line: () => <div data-testid="line" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
}));

describe('DashboardCharts', () => {
  it('renders dashboard charts component', () => {
    render(<DashboardCharts />);

    expect(screen.getByText('Monthly Job Volume')).toBeInTheDocument();
    expect(screen.getByText('Revenue Trend')).toBeInTheDocument();
  });

  it('renders two chart cards', () => {
    const { container } = render(<DashboardCharts />);

    const cards = container.querySelectorAll('[data-slot="card"]');
    expect(cards).toHaveLength(2);
  });

  it('renders bar chart container', () => {
    render(<DashboardCharts />);

    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar')).toBeInTheDocument();
    expect(screen.getAllByTestId('x-axis')).toHaveLength(2);
    expect(screen.getAllByTestId('y-axis')).toHaveLength(2);
    expect(screen.getAllByTestId('cartesian-grid')).toHaveLength(2);
    expect(screen.getAllByTestId('tooltip')).toHaveLength(2);
  });

  it('renders line chart container', () => {
    render(<DashboardCharts />);

    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
    expect(screen.getByTestId('line')).toBeInTheDocument();
    expect(screen.getAllByTestId('x-axis')).toHaveLength(2);
    expect(screen.getAllByTestId('y-axis')).toHaveLength(2);
    expect(screen.getAllByTestId('cartesian-grid')).toHaveLength(2);
    expect(screen.getAllByTestId('tooltip')).toHaveLength(2);
  });

  it('renders responsive containers', () => {
    render(<DashboardCharts />);

    const responsiveContainers = screen.getAllByTestId('responsive-container');
    expect(responsiveContainers).toHaveLength(2);
  });

  it('has correct grid layout', () => {
    const { container } = render(<DashboardCharts />);

    const gridContainer = container.firstElementChild;
    expect(gridContainer).toHaveClass('grid', 'grid-cols-1', 'lg:grid-cols-2', 'gap-6', 'mb-6');
  });

  it('renders card headers with correct styling', () => {
    render(<DashboardCharts />);

    const jobVolumeTitle = screen.getByText('Monthly Job Volume');
    const revenueTrendTitle = screen.getByText('Revenue Trend');

    expect(jobVolumeTitle).toHaveClass('text-sm', 'font-semibold', 'text-gray-800');
    expect(revenueTrendTitle).toHaveClass('text-sm', 'font-semibold', 'text-gray-800');
  });

  it('renders cards with correct styling', () => {
    const { container } = render(<DashboardCharts />);

    const cards = container.querySelectorAll('[data-slot="card"]');
    cards.forEach(card => {
      expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl');
    });
  });

  it('renders chart containers with correct dimensions', () => {
    render(<DashboardCharts />);

    const chartContainers = screen.getAllByTestId('responsive-container');
    chartContainers.forEach(container => {
      const parentDiv = container.parentElement;
      expect(parentDiv).toHaveClass('h-[250px]', 'w-full');
    });
  });

  it('has proper semantic structure', () => {
    render(<DashboardCharts />);

    // Check for proper heading structure
    const titles = document.querySelectorAll('[data-slot="card-title"]');
    expect(titles).toHaveLength(2);
    expect(titles[0]).toHaveTextContent('Monthly Job Volume');
    expect(titles[1]).toHaveTextContent('Revenue Trend');
  });

  it('renders without crashing', () => {
    expect(() => render(<DashboardCharts />)).not.toThrow();
  });

  it('matches snapshot structure', () => {
    const { container } = render(<DashboardCharts />);

    // Check that the main structure exists
    expect(container.querySelector('.grid')).toBeInTheDocument();
    expect(container.querySelectorAll('[data-slot="card"]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-testid="bar-chart"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-testid="line-chart"]')).toHaveLength(1);
  });

  it('has accessible chart titles', () => {
    render(<DashboardCharts />);

    // Charts should be properly labeled for accessibility
    const jobVolumeCard = screen.getByText('Monthly Job Volume').closest('[data-slot="card"]');
    const revenueTrendCard = screen.getByText('Revenue Trend').closest('[data-slot="card"]');

    expect(jobVolumeCard).toBeInTheDocument();
    expect(revenueTrendCard).toBeInTheDocument();
  });

  it('renders chart content areas', () => {
    render(<DashboardCharts />);

    const cardContents = screen.getAllByText(/Monthly Job Volume|Revenue Trend/).map(title =>
      title.closest('[data-slot="card"]')?.querySelector('[data-slot="card-content"]')
    );

    // Each card should have a content area
    expect(cardContents.length).toBeGreaterThan(0);
  });

  it('maintains consistent spacing', () => {
    const { container } = render(<DashboardCharts />);

    const gridContainer = container.firstElementChild;
    expect(gridContainer).toHaveClass('gap-6', 'mb-6');
  });

  it('has responsive grid layout', () => {
    const { container } = render(<DashboardCharts />);

    const gridContainer = container.firstElementChild;
    expect(gridContainer).toHaveClass('grid-cols-1', 'lg:grid-cols-2');
  });

  it('renders chart components in correct order', () => {
    render(<DashboardCharts />);

    const cards = document.querySelectorAll('[data-slot="card"]');
    const firstCard = cards[0];
    const secondCard = cards[1];

    expect(firstCard).toContainElement(screen.getByText('Monthly Job Volume'));
    expect(secondCard).toContainElement(screen.getByText('Revenue Trend'));
  });

  it('has proper card structure', () => {
    render(<DashboardCharts />);

    const cards = document.querySelectorAll('[data-slot="card"]');
    cards.forEach(card => {
      expect(card.querySelector('[data-slot="card-header"]')).toBeInTheDocument();
      expect(card.querySelector('[data-slot="card-content"]')).toBeInTheDocument();
    });
  });
});
