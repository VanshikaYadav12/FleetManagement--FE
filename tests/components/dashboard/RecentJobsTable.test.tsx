import { render, screen, within } from '@testing-library/react';
import { getStatusBadge, RecentJobsTable } from '@/components/dashboard/RecentJobsTable';

describe('RecentJobsTable', () => {
  it('renders recent jobs table', () => {
    render(<RecentJobsTable />);

    expect(screen.getByText('Recent Job Cards')).toBeInTheDocument();
    expect(screen.getByText('View All')).toBeInTheDocument();
  });

  it('renders table headers', () => {
    render(<RecentJobsTable />);

    expect(screen.getByText('JOB CARD ID')).toBeInTheDocument();
    expect(screen.getByText('CLIENT')).toBeInTheDocument();
    expect(screen.getByText('VEHICLE NO.')).toBeInTheDocument();
    expect(screen.getByText('WORKSHOP')).toBeInTheDocument();
    expect(screen.getByText('CITY')).toBeInTheDocument();
    expect(screen.getByText('STATUS')).toBeInTheDocument();
    expect(screen.getByText('DATE')).toBeInTheDocument();
  });

  it('renders all job data', () => {
    render(<RecentJobsTable />);

    expect(screen.getByText('JC-1234')).toBeInTheDocument();
    expect(screen.getByText('John Smith')).toBeInTheDocument();
    expect(screen.getByText('MH-12-AB-1234')).toBeInTheDocument();
    expect(screen.getByText('QuickFix Motors')).toBeInTheDocument();
    expect(screen.getByText('Mumbai')).toBeInTheDocument();
    expect(screen.getByText('2026-04-05')).toBeInTheDocument();

    expect(screen.getByText('JC-1235')).toBeInTheDocument();
    expect(screen.getByText('Sarah Johnson')).toBeInTheDocument();
    expect(screen.getByText('DL-01-CD-5678')).toBeInTheDocument();
    expect(screen.getByText('Auto Care Hub')).toBeInTheDocument();
    expect(screen.getByText('Delhi')).toBeInTheDocument();
    expect(screen.getAllByText('2026-04-04')).toHaveLength(2);
  });

  it('renders status badges correctly', () => {
    render(<RecentJobsTable />);

    expect(screen.getByText('Pickup Pending')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Services In Progress')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Ready for Delivery')).toBeInTheDocument();
  });

  it('renders a fallback badge for an unknown status', () => {
    render(getStatusBadge('Unexpected Status'));

    const badge = screen.getByText('Unexpected Status');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-gray-100', 'text-gray-700');
  });

  it('has correct card styling', () => {
    const { container } = render(<RecentJobsTable />);

    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl');
  });

  it('has correct header styling', () => {
    render(<RecentJobsTable />);

    const title = screen.getByText('Recent Job Cards');
    const viewAllButton = screen.getByText('View All');

    expect(title).toHaveClass('text-sm', 'font-semibold', 'text-gray-800');
    expect(viewAllButton).toHaveClass('text-xs', 'text-[#4f00ff]', 'font-medium', 'hover:underline');
  });

  it('has correct table header styling', () => {
    render(<RecentJobsTable />);

    const headers = screen.getAllByRole('columnheader');
    headers.forEach(header => {
      expect(header).toHaveClass('text-xs', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider');
    });

    const dateHeader = screen.getByText('DATE');
    expect(dateHeader).toHaveClass('text-right');
  });

  it('has correct table row styling', () => {
    render(<RecentJobsTable />);

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const rows = within(tbody).getAllByRole('row');

    rows.forEach(row => {
      expect(row).toHaveClass('border-b-gray-50', 'hover:bg-gray-50/50');
    });
  });

  it('has correct table cell styling', () => {
    render(<RecentJobsTable />);

    const jobCardIdCell = screen.getByText('JC-1234');
    const clientCell = screen.getByText('John Smith');
    const dateCell = screen.getByText('2026-04-05');

    expect(jobCardIdCell).toHaveClass('font-medium', 'text-sm', 'text-gray-900');
    expect(clientCell).toHaveClass('text-sm', 'text-gray-600');
    expect(dateCell).toHaveClass('text-sm', 'text-gray-600', 'text-right');
  });

  it('renders correct number of rows', () => {
    render(<RecentJobsTable />);

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    expect(dataRows).toHaveLength(5);
  });

  it('has proper semantic structure', () => {
    render(<RecentJobsTable />);

    const table = screen.getByRole('table');
    const heading = screen.getByText('Recent Job Cards');

    expect(table).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    expect(() => render(<RecentJobsTable />)).not.toThrow();
  });

  it('has correct status badge styling', () => {
    render(<RecentJobsTable />);

    const pickupPendingBadge = screen.getByText('Pickup Pending');
    const inProgressBadge = screen.getByText('In Progress');
    const completedBadge = screen.getByText('Completed');

    expect(pickupPendingBadge).toHaveClass('bg-amber-100', 'text-amber-700', 'hover:bg-amber-100', 'font-medium', 'border-0', 'shadow-none');
    expect(inProgressBadge).toHaveClass('bg-orange-100', 'text-orange-700', 'hover:bg-orange-100', 'font-medium', 'border-0', 'shadow-none');
    expect(completedBadge).toHaveClass('bg-green-100', 'text-green-700', 'hover:bg-green-100', 'font-medium', 'border-0', 'shadow-none');
  });

  it('has correct header layout', () => {
    render(<RecentJobsTable />);

    const header = screen.getByText('Recent Job Cards').closest('[data-slot="card-header"]');
    expect(header).toHaveClass('pb-2', 'flex', 'flex-row', 'items-center', 'justify-between');
  });

  it('has proper table structure', () => {
    render(<RecentJobsTable />);

    const table = screen.getByRole('table');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');

    expect(thead).toBeInTheDocument();
    expect(tbody).toBeInTheDocument();
  });

  it('has correct header row styling', () => {
    render(<RecentJobsTable />);

    const headerRow = screen.getByText('JOB CARD ID').closest('tr');
    expect(headerRow).toHaveClass('border-b-gray-100', 'hover:bg-transparent');
  });

  it('renders all job data correctly', () => {
    render(<RecentJobsTable />);

    // Check all jobs are rendered
    expect(screen.getByText('JC-1234')).toBeInTheDocument();
    expect(screen.getByText('JC-1235')).toBeInTheDocument();
    expect(screen.getByText('JC-1236')).toBeInTheDocument();
    expect(screen.getByText('JC-1237')).toBeInTheDocument();
    expect(screen.getByText('JC-1238')).toBeInTheDocument();
  });

  it('has proper button styling', () => {
    render(<RecentJobsTable />);

    const viewAllButton = screen.getByText('View All');
    expect(viewAllButton).toHaveAttribute('type', 'button');
  });

  it('has accessible table structure', () => {
    render(<RecentJobsTable />);

    const table = screen.getByRole('table');
    const headers = screen.getAllByRole('columnheader');
    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const rows = within(tbody).getAllByRole('row');

    expect(table).toBeInTheDocument();
    expect(headers.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('has correct data order', () => {
    render(<RecentJobsTable />);

    const jobIds = screen.getAllByText(/^JC-\d+$/);
    
    expect(jobIds[0]).toHaveTextContent('JC-1234');
    expect(jobIds[1]).toHaveTextContent('JC-1235');
    expect(jobIds[2]).toHaveTextContent('JC-1236');
    expect(jobIds[3]).toHaveTextContent('JC-1237');
    expect(jobIds[4]).toHaveTextContent('JC-1238');
  });

  it('has proper cell content alignment', () => {
    render(<RecentJobsTable />);

    const dateCells = screen.getAllByText(/^\d{4}-\d{2}-\d{2}$/);
    dateCells.forEach(cell => {
      expect(cell).toHaveClass('text-right');
    });
  });

  it('has consistent text styling', () => {
    render(<RecentJobsTable />);

    const headers = screen.getAllByRole('columnheader');
    const dataCells = screen.getAllByRole('cell').filter(cell =>
      !cell.querySelector('[data-slot="badge"]')
    );

    headers.forEach(header => {
      expect(header).toHaveClass('text-gray-500');
    });

    dataCells.forEach(cell => {
      expect(cell).toHaveClass('text-sm');
      expect(cell).toHaveClass(/text-gray-(600|900)/);
    });
  });

  it('has proper border styling', () => {
    render(<RecentJobsTable />);

    const headerRow = screen.getByText('JOB CARD ID').closest('tr');
    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    expect(headerRow).toHaveClass('border-b-gray-100');
    dataRows.forEach(row => {
      expect(row).toHaveClass('border-b-gray-50');
    });
  });

  it('has correct hover states', () => {
    render(<RecentJobsTable />);

    const headerRow = screen.getByText('JOB CARD ID').closest('tr');
    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    expect(headerRow).toHaveClass('hover:bg-transparent');
    dataRows.forEach(row => {
      expect(row).toHaveClass('hover:bg-gray-50/50');
    });
  });

  it('has proper font weights', () => {
    render(<RecentJobsTable />);

    const jobCardIdCells = screen.getAllByText(/^JC-\d+$/);
    const clientCells = screen.getAllByText(/^(John Smith|Sarah Johnson|Mike Williams|Emily Brown|David Lee)$/);

    jobCardIdCells.forEach(cell => {
      expect(cell).toHaveClass('font-medium');
    });

    clientCells.forEach(cell => {
      expect(cell).not.toHaveClass('font-medium');
    });
  });

  it('has proper text colors', () => {
    render(<RecentJobsTable />);

    const title = screen.getByText('Recent Job Cards');
    const headers = screen.getAllByRole('columnheader');
    const jobCardIdCells = screen.getAllByText(/^JC-\d+$/);
    const clientCells = screen.getAllByText(/^(John Smith|Sarah Johnson|Mike Williams|Emily Brown|David Lee)$/);

    expect(title).toHaveClass('text-gray-800');
    headers.forEach(header => {
      expect(header).toHaveClass('text-gray-500');
    });
    jobCardIdCells.forEach(cell => {
      expect(cell).toHaveClass('text-gray-900');
    });
    clientCells.forEach(cell => {
      expect(cell).toHaveClass('text-gray-600');
    });
  });

  it('has proper spacing and layout', () => {
    render(<RecentJobsTable />);

    const card = document.querySelector('[data-slot="card"]');
    const header = screen.getByText('Recent Job Cards').closest('[data-slot="card-header"]');
    const content = screen.getByRole('table').closest('[data-slot="card-content"]');

    expect(card).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(content).toBeInTheDocument();
  });

  it('has responsive design considerations', () => {
    render(<RecentJobsTable />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
  });
});
