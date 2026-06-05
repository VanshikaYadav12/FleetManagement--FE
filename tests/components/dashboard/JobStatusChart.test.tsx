import { render, screen } from '@testing-library/react';
import { JobStatusChart } from '@/components/dashboard/JobStatusChart';

// Mock recharts components
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  PieChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ children, label }: { children: React.ReactNode; label?: (props: any) => React.ReactNode }) => (
    <div data-testid="pie">
      <svg data-testid="pie-labels">
        {label?.({ cx: 100, cy: 100, midAngle: 0, innerRadius: 0, outerRadius: 80, name: 'In Progress', index: 0 })}
        {label?.({ cx: 100, cy: 100, midAngle: 180, innerRadius: 0, outerRadius: 80, name: 'Completed', index: 4 })}
      </svg>
      {children}
    </div>
  ),
  Cell: ({ fill }: { fill: string }) => (
    <div data-testid="cell" style={{ backgroundColor: fill }} />
  ),
}));

describe('JobStatusChart', () => {
  it('renders job status chart', () => {
    render(<JobStatusChart />);

    expect(screen.getByText('Job Status Breakdown')).toBeInTheDocument();
  });

  it('renders pie chart container', () => {
    render(<JobStatusChart />);

    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie')).toBeInTheDocument();
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('renders all legend items', () => {
    render(<JobStatusChart />);

    expect(screen.getByText('Pickup Pending: 25')).toBeInTheDocument();
    expect(screen.getByText('In Inspection: 40')).toBeInTheDocument();
    expect(screen.getByText('In Progress: 55')).toBeInTheDocument();
    expect(screen.getByText('Completed: 180')).toBeInTheDocument();
    expect(screen.getByText('Delivery Pending: 15')).toBeInTheDocument();
  });

  it('renders correct number of cells', () => {
    render(<JobStatusChart />);

    const cells = screen.getAllByTestId('cell');
    expect(cells).toHaveLength(5);
  });

  it('has correct card styling', () => {
    const { container } = render(<JobStatusChart />);

    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl', 'h-[420px]', 'flex', 'flex-col');
  });

  it('has correct header styling', () => {
    render(<JobStatusChart />);

    const title = screen.getByText('Job Status Breakdown');
    expect(title).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-800');
  });

  it('has correct content area styling', () => {
    render(<JobStatusChart />);

    const contentArea = screen.getByText('Pickup Pending: 25').closest('[data-slot="card-content"]');
    expect(contentArea).toHaveClass('flex', 'flex-col', 'flex-1', 'items-center', 'justify-between', 'p-6');
  });

  it('renders chart container with correct dimensions', () => {
    render(<JobStatusChart />);

    const chartContainer = screen.getByTestId('responsive-container').parentElement;
    expect(chartContainer).toHaveClass('w-full', 'flex-1', 'min-h-0', 'relative', '-mt-4');
  });

  it('renders legend with correct layout', () => {
    render(<JobStatusChart />);

    const legendContainer = screen.getByText('Pickup Pending: 25').closest('.flex-col');
    expect(legendContainer).toHaveClass('w-full', 'mt-4', 'flex', 'flex-col', 'items-center', 'justify-center', 'gap-3');
  });

  it('renders legend items in correct order', () => {
    render(<JobStatusChart />);

    const legendItems = screen.getAllByText(/:/);
    expect(legendItems[0]).toHaveTextContent('Pickup Pending: 25');
    expect(legendItems[1]).toHaveTextContent('In Inspection: 40');
    expect(legendItems[2]).toHaveTextContent('In Progress: 55');
    expect(legendItems[3]).toHaveTextContent('Completed: 180');
    expect(legendItems[4]).toHaveTextContent('Delivery Pending: 15');
  });

  it('renders legend color indicators', () => {
    render(<JobStatusChart />);

    const colorIndicators = screen.getAllByRole('generic').filter(el => 
      el.classList.contains('w-2.5') && el.classList.contains('h-2.5')
    );
    expect(colorIndicators).toHaveLength(5);
  });

  it('has proper semantic structure', () => {
    render(<JobStatusChart />);

    const card = document.querySelector('[data-slot="card"]');
    const heading = document.querySelector('[data-slot="card-title"]');

    expect(card).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('Job Status Breakdown');
  });

  it('renders without crashing', () => {
    expect(() => render(<JobStatusChart />)).not.toThrow();
  });

  it('has proper legend text styling', () => {
    render(<JobStatusChart />);

    const legendTexts = screen.getAllByText(/:/);
    legendTexts.forEach(text => {
      expect(text).toHaveClass('text-[13px]', 'text-gray-600', 'font-medium');
    });
  });

  it('has correct legend layout structure', () => {
    render(<JobStatusChart />);

    const firstRow = screen.getByText('Pickup Pending: 25').parentElement?.parentElement;
    const secondRow = screen.getByText('Delivery Pending: 15').parentElement?.parentElement;

    expect(firstRow).toHaveClass('flex', 'flex-wrap', 'justify-center', 'items-center', 'gap-x-6', 'gap-y-3');
    expect(secondRow).toHaveClass('flex', 'justify-center', 'items-center', 'gap-x-6');
  });

  it('has proper card header structure', () => {
    render(<JobStatusChart />);

    const header = screen.getByText('Job Status Breakdown').closest('[data-slot="card-header"]');
    expect(header).toHaveClass('pb-0', 'pt-5', 'px-6');
  });

  it('has correct color indicators styling', () => {
    render(<JobStatusChart />);

    const colorIndicators = screen.getAllByRole('generic').filter(el => 
      el.classList.contains('w-2.5') && el.classList.contains('h-2.5')
    );
    colorIndicators.forEach(indicator => {
      expect(indicator).toHaveClass('w-2.5', 'h-2.5', 'rounded-full');
    });
  });

  it('has proper legend item layout', () => {
    render(<JobStatusChart />);

    const legendItems = screen.getAllByText(/:/).map(text => text.parentElement);
    legendItems.forEach(item => {
      expect(item).toHaveClass('flex', 'items-center', 'gap-2');
    });
  });

  it('maintains consistent spacing', () => {
    render(<JobStatusChart />);

    const legendContainer = screen.getByText('Pickup Pending: 25').closest('.flex-col');
    expect(legendContainer).toHaveClass('gap-3', 'mt-4');
  });

  it('has correct responsive design', () => {
    render(<JobStatusChart />);

    const card = document.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('h-[420px]');
  });

  it('has proper flex layout', () => {
    render(<JobStatusChart />);

    const card = document.querySelector('[data-slot="card"]');
    const contentArea = screen.getByText('Pickup Pending: 25').closest('[data-slot="card-content"]');

    expect(card).toHaveClass('flex', 'flex-col');
    expect(contentArea).toHaveClass('flex', 'flex-col', 'flex-1');
  });

  it('has proper chart positioning', () => {
    render(<JobStatusChart />);

    const chartContainer = screen.getByTestId('responsive-container').parentElement;
    expect(chartContainer).toHaveClass('relative', '-mt-4');
  });

  it('has correct legend positioning', () => {
    render(<JobStatusChart />);

    const legendContainer = screen.getByText('Pickup Pending: 25').closest('.flex-col');
    expect(legendContainer).toHaveClass('items-center', 'justify-center');
  });

  it('has proper color scheme', () => {
    render(<JobStatusChart />);

    const legendTexts = screen.getAllByText(/:/);
    legendTexts.forEach(text => {
      expect(text).toHaveClass('text-gray-600');
    });
  });

  it('has correct font sizes', () => {
    render(<JobStatusChart />);

    const title = screen.getByText('Job Status Breakdown');
    const legendTexts = screen.getAllByText(/:/);

    expect(title).toHaveClass('text-[15px]');
    legendTexts.forEach(text => {
      expect(text).toHaveClass('text-[13px]');
    });
  });

  it('has correct font weights', () => {
    render(<JobStatusChart />);

    const title = screen.getByText('Job Status Breakdown');
    const legendTexts = screen.getAllByText(/:/);

    expect(title).toHaveClass('font-semibold');
    legendTexts.forEach(text => {
      expect(text).toHaveClass('font-medium');
    });
  });

  it('has proper border and shadow styling', () => {
    render(<JobStatusChart />);

    const card = document.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100');
  });

  it('has accessible heading structure', () => {
    render(<JobStatusChart />);

    const heading = document.querySelector('[data-slot="card-title"]');
    expect(heading).toHaveTextContent('Job Status Breakdown');
  });

  it('has correct legend item count distribution', () => {
    render(<JobStatusChart />);

    const firstRow = screen.getByText('Pickup Pending: 25').parentElement?.parentElement;
    const secondRow = screen.getByText('Delivery Pending: 15').parentElement?.parentElement;

    const firstRowItems = firstRow?.querySelectorAll(':scope > div');
    const secondRowItems = secondRow?.querySelectorAll(':scope > div');

    expect(firstRowItems?.length).toBe(4); // First 4 items
    expect(secondRowItems?.length).toBe(1); // Last item
  });

  it('has proper chart container dimensions', () => {
    render(<JobStatusChart />);

    const chartContainer = screen.getByTestId('responsive-container').parentElement;
    expect(chartContainer).toHaveClass('w-full', 'flex-1', 'min-h-0');
  });
});
