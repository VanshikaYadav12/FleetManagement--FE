import { render, screen, within } from '@testing-library/react';
import { ReusableDataTable, type ColumnDef } from '@/components/table/ReusableDataTable';

interface TestData {
  id: string;
  name: string;
  email: string;
  status: string;
  amount: number;
}

describe('ReusableDataTable', () => {
  const mockColumns: ColumnDef<TestData>[] = [
    { key: 'id', header: 'ID', width: 'w-20' },
    { key: 'name', header: 'Name', width: 'w-32' },
    { key: 'email', header: 'Email', width: 'w-48' },
    { key: 'status', header: 'Status', align: 'center' },
    { key: 'amount', header: 'Amount', align: 'right' },
  ];

  const mockData: TestData[] = [
    { id: '1', name: 'John Doe', email: 'john@example.com', status: 'Active', amount: 100 },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', status: 'Inactive', amount: 200 },
  ];

  const keyExtractor = (item: TestData) => item.id;

  const renderComponent = (props = {}) => {
    return render(
      <ReusableDataTable
        columns={mockColumns}
        data={mockData}
        keyExtractor={keyExtractor}
        {...props}
      />
    );
  };

  it('renders table component', () => {
    renderComponent();

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Amount')).toBeInTheDocument();
  });

  it('renders data rows', () => {
    renderComponent();

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('jane@example.com')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('200')).toBeInTheDocument();
  });

  it('renders correct number of rows', () => {
    renderComponent();

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');
    expect(dataRows).toHaveLength(2);
  });

  it('has correct card styling', () => {
    const { container } = renderComponent();

    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl', 'overflow-hidden', 'w-full');
  });

  it('has correct table container styling', () => {
    renderComponent();

    const tableContainer = screen.getByRole('table').parentElement;
    expect(tableContainer).toHaveClass('w-full', 'overflow-x-auto');
  });

  it('has correct table styling', () => {
    renderComponent();

    const table = screen.getByRole('table');
    expect(table).toHaveClass('w-full', 'min-w-200');
  });

  it('has correct header styling', () => {
    renderComponent();

    const headerRow = screen.getByText('ID').closest('tr');
    expect(headerRow).toHaveClass('border-b-gray-100', 'bg-[#F8F9FA]', 'hover:bg-[#F8F9FA]');
  });

  it('has correct header cell styling', () => {
    renderComponent();

    const idHeader = screen.getByText('ID');
    const nameHeader = screen.getByText('Name');
    const statusHeader = screen.getByText('Status');
    const amountHeader = screen.getByText('Amount');

    expect(idHeader).toHaveClass('h-13', 'px-6', 'text-[12px]', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider', 'whitespace-nowrap', 'w-20', 'text-left');
    expect(nameHeader).toHaveClass('h-13', 'px-6', 'text-[12px]', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider', 'whitespace-nowrap', 'w-32', 'text-left');
    expect(statusHeader).toHaveClass('h-13', 'px-6', 'text-[12px]', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider', 'whitespace-nowrap', 'text-center');
    expect(amountHeader).toHaveClass('h-13', 'px-6', 'text-[12px]', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider', 'whitespace-nowrap', 'text-right');
  });

  it('has correct data row styling', () => {
    renderComponent();

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    dataRows.forEach(row => {
      expect(row).toHaveClass('border-b-gray-50', 'hover:bg-gray-50/50', 'transition-colors');
    });
  });

  it('has correct data cell styling', () => {
    renderComponent();

    const dataCells = screen.getAllByRole('cell').filter(cell => 
      !cell.classList.contains('text-center') && !cell.classList.contains('text-right')
    );

    dataCells.forEach(cell => {
      expect(cell).toHaveClass('px-6', 'py-4', 'text-[13px]', 'text-left');
    });
  });

  it('handles custom cell rendering', () => {
    const customColumns: ColumnDef<TestData>[] = [
      {
        key: 'name',
        header: 'Name',
        cell: (item) => <span data-testid="custom-cell">{item.name.toUpperCase()}</span>,
      },
    ];

    renderComponent({ columns: customColumns });

    const customCells = screen.getAllByTestId('custom-cell');
    expect(customCells).toHaveLength(mockData.length);
    expect(customCells[0]).toHaveTextContent('JOHN DOE');
  });

  it('handles full width rows', () => {
    const fullWidthRow = (item: TestData) => (
      <div data-testid="full-width-row">Full width content for {item.name}</div>
    );

    renderComponent({ fullWidthRow });

    const fullWidthRows = screen.getAllByTestId('full-width-row');
    expect(fullWidthRows).toHaveLength(mockData.length);
    expect(screen.getByText('Full width content for John Doe')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderComponent({ data: [] });

    expect(screen.getByText('No results found.')).toBeInTheDocument();
  });

  it('has correct empty state styling', () => {
    renderComponent({ data: [] });

    const emptyRow = screen.getByText('No results found.').closest('tr');
    const emptyCell = screen.getByText('No results found.').closest('td');

    expect(emptyRow).toBeInTheDocument();
    expect(emptyCell).toHaveClass('h-24', 'text-center', 'text-gray-500');
    expect(emptyCell).toHaveAttribute('colSpan', String(mockColumns.length));
  });

  it('has proper semantic structure', () => {
    renderComponent();

    const table = screen.getByRole('table');
    const headers = screen.getAllByRole('columnheader');
    const rows = screen.getAllByRole('row').filter(row => 
      !row.getAttribute('role')?.includes('columnheader')
    );

    expect(table).toBeInTheDocument();
    expect(headers.length).toBeGreaterThan(0);
    expect(rows.length).toBeGreaterThan(0);
  });

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow();
  });

  it('handles different alignment options', () => {
    const alignedColumns: ColumnDef<TestData>[] = [
      { key: 'left', header: 'Left', align: 'left' },
      { key: 'center', header: 'Center', align: 'center' },
      { key: 'right', header: 'Right', align: 'right' },
    ];

    renderComponent({ columns: alignedColumns, data: [{ id: '1', left: 'L', center: 'C', right: 'R' }] });

    const leftHeader = screen.getByText('Left');
    const centerHeader = screen.getByText('Center');
    const rightHeader = screen.getByText('Right');

    expect(leftHeader).toHaveClass('text-left');
    expect(centerHeader).toHaveClass('text-center');
    expect(rightHeader).toHaveClass('text-right');
  });

  it('handles width classes correctly', () => {
    renderComponent();

    const idHeader = screen.getByText('ID');
    const nameHeader = screen.getByText('Name');

    expect(idHeader).toHaveClass('w-20');
    expect(nameHeader).toHaveClass('w-32');
  });

  it('has correct responsive design', () => {
    renderComponent();

    const tableContainer = screen.getByRole('table').parentElement;
    expect(tableContainer).toHaveClass('overflow-x-auto');
  });

  it('has proper card content styling', () => {
    renderComponent();

    const cardContent = screen.getByRole('table').closest('[data-slot="card-content"]');
    expect(cardContent).toHaveClass('p-0');
  });

  it('has proper table header structure', () => {
    renderComponent();

    const table = screen.getByRole('table');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');

    expect(thead).toBeInTheDocument();
    expect(tbody).toBeInTheDocument();
  });

  it('handles large data sets', () => {
    const largeData = Array.from({ length: 100 }, (_, i) => ({
      id: String(i),
      name: `User ${i}`,
      email: `user${i}@example.com`,
      status: 'Active',
      amount: i * 10,
    }));

    renderComponent({ data: largeData });

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');
    expect(dataRows).toHaveLength(100);
  });

  it('has correct hover states', () => {
    renderComponent();

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    dataRows.forEach(row => {
      expect(row).toHaveClass('hover:bg-gray-50/50', 'transition-colors');
    });
  });

  it('has correct border styling', () => {
    renderComponent();

    const headerRow = screen.getByText('ID').closest('tr');
    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');

    expect(headerRow).toHaveClass('border-b-gray-100');
    dataRows.forEach(row => {
      expect(row).toHaveClass('border-b-gray-50');
    });
  });

  it('has proper text styling', () => {
    renderComponent();

    const headers = screen.getAllByRole('columnheader');
    const dataCells = screen.getAllByRole('cell');

    headers.forEach(header => {
      expect(header).toHaveClass('text-[12px]', 'font-semibold', 'text-gray-500', 'uppercase', 'tracking-wider');
    });

    dataCells.forEach(cell => {
      expect(cell).toHaveClass('text-[13px]');
    });
  });

  it('has proper spacing', () => {
    renderComponent();

    const headers = screen.getAllByRole('columnheader');
    const dataCells = screen.getAllByRole('cell');

    headers.forEach(header => {
      expect(header).toHaveClass('h-13', 'px-6');
    });

    dataCells.forEach(cell => {
      expect(cell).toHaveClass('px-6', 'py-4');
    });
  });

  it('has proper whitespace handling', () => {
    renderComponent();

    const headers = screen.getAllByRole('columnheader');
    headers.forEach(header => {
      expect(header).toHaveClass('whitespace-nowrap');
    });
  });

  it('has correct key extraction', () => {
    renderComponent();

    const tbody = screen.getByRole('table').querySelector('tbody')!;
    const dataRows = within(tbody).getAllByRole('row');
    expect(dataRows).toHaveLength(mockData.length);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('handles missing cell function', () => {
    const columnsWithoutCell: ColumnDef<TestData>[] = [
      { key: 'name', header: 'Name' },
    ];

    renderComponent({ columns: columnsWithoutCell, data: [{ id: '1', name: 'John' }] });

    expect(screen.getByText('John')).toBeInTheDocument();
  });

  it('has proper overflow handling', () => {
    renderComponent();

    const table = screen.getByRole('table');
    const tableContainer = table.parentElement;

    expect(table).toHaveClass('min-w-200');
    expect(tableContainer).toHaveClass('overflow-x-auto');
  });

  it('has correct accessibility attributes', () => {
    renderComponent();

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    const headers = screen.getAllByRole('columnheader');
    headers.forEach(header => {
      expect(header).toBeInTheDocument();
    });

    const cells = screen.getAllByRole('cell');
    cells.forEach(cell => {
      expect(cell).toBeInTheDocument();
    });
  });

  it('has proper table structure', () => {
    renderComponent();

    const table = screen.getByRole('table');
    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');

    expect(thead).toBeInTheDocument();
    expect(tbody).toBeInTheDocument();
    expect(table).toContainElement(thead!);
    expect(table).toContainElement(tbody!);
  });

  it('handles complex data structures', () => {
    const complexData = [
      { id: '1', user: { name: 'John', email: 'john@example.com' }, status: 'Active' },
    ];

    const complexColumns: ColumnDef<typeof complexData[0]>[] = [
      { key: 'user.name', header: 'Name', cell: (item) => item.user.name },
      { key: 'user.email', header: 'Email', cell: (item) => item.user.email },
      { key: 'status', header: 'Status' },
    ];

    renderComponent({ columns: complexColumns, data: complexData, keyExtractor: (item: typeof complexData[0]) => item.id });

    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });
});
