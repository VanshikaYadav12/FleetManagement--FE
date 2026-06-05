import { render, screen } from '@testing-library/react';
import { JobLocationsCard } from '@/components/dashboard/JobLocationsCard';

describe('JobLocationsCard', () => {
  it('renders job locations card', () => {
    render(<JobLocationsCard />);

    expect(screen.getByText('Job Locations')).toBeInTheDocument();
  });

  it('renders map placeholder with correct text', () => {
    render(<JobLocationsCard />);

    expect(screen.getByText('Map with job locations')).toBeInTheDocument();
    expect(screen.getByText('Interactive map showing active jobs')).toBeInTheDocument();
  });

  it('renders MapPin icon', () => {
    render(<JobLocationsCard />);

    const mapPin = document.querySelector('svg') as SVGElement;
    expect(mapPin).toBeInTheDocument();
  });

  it('has correct card styling', () => {
    const { container } = render(<JobLocationsCard />);

    const card = container.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl', 'h-[420px]', 'flex', 'flex-col');
  });

  it('has correct header structure', () => {
    render(<JobLocationsCard />);

    const title = screen.getByText('Job Locations');
    expect(title).toHaveClass('text-[15px]', 'font-semibold', 'text-gray-800');
  });

  it('has correct content area styling', () => {
    render(<JobLocationsCard />);

    const contentArea = screen.getByText('Map with job locations').closest('[data-slot="card-content"]');
    expect(contentArea).toHaveClass('flex-1', 'p-6', 'flex', 'flex-col');
  });

  it('has map placeholder styling', () => {
    render(<JobLocationsCard />);

    const mapPlaceholder = screen.getByText('Map with job locations').parentElement;
    expect(mapPlaceholder).toHaveClass('w-full', 'flex-1', 'bg-[#F4F5F7]', 'rounded-lg', 'flex', 'flex-col', 'items-center', 'justify-center', 'text-center');
  });

  it('has correct text styling for map title', () => {
    render(<JobLocationsCard />);

    const mapTitle = screen.getByText('Map with job locations');
    expect(mapTitle).toHaveClass('text-[13px]', 'font-semibold', 'text-gray-500', 'tracking-wide');
  });

  it('has correct text styling for map description', () => {
    render(<JobLocationsCard />);

    const mapDescription = screen.getByText('Interactive map showing active jobs');
    expect(mapDescription).toHaveClass('text-[11px]', 'text-gray-400', 'mt-1');
  });

  it('has proper semantic structure', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]');
    const heading = screen.getByRole('heading', { level: 4 });

    expect(card).toBeInTheDocument();
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('Map with job locations');
  });

  it('renders without crashing', () => {
    expect(() => render(<JobLocationsCard />)).not.toThrow();
  });

  it('has correct card header structure', () => {
    render(<JobLocationsCard />);

    const header = screen.getByText('Job Locations').closest('[data-slot="card-header"]');
    expect(header).toHaveClass('pb-0', 'pt-5', 'px-6');
  });

  it('maintains proper spacing and layout', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('h-[420px]', 'flex', 'flex-col');
  });

  it('has accessible heading structure', () => {
    render(<JobLocationsCard />);

    const heading = screen.getByRole('heading', { level: 4 });
    expect(heading).toHaveTextContent('Map with job locations');
  });

  it('has proper icon styling', () => {
    render(<JobLocationsCard />);

    const icon = document.querySelector('svg') as SVGElement as SVGElement;
    expect(icon).toHaveClass('w-6', 'h-6', 'text-[#0EA5E9]', 'mb-3');
  });

  it('has correct content hierarchy', () => {
    render(<JobLocationsCard />);

    const title = screen.getByText('Map with job locations');
    const description = screen.getByText('Interactive map showing active jobs');

    // Description should come after title
    expect(title.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has proper card layout structure', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]') as HTMLElement;
    const header = card.querySelector('[data-slot="card-header"]') as HTMLElement;
    const content = card.querySelector('[data-slot="card-content"]') as HTMLElement;

    expect(header).toBeInTheDocument();
    expect(content).toBeInTheDocument();
    expect(card).toContainElement(header);
    expect(card).toContainElement(content);
  });

  it('maintains consistent color scheme', () => {
    render(<JobLocationsCard />);

    const title = screen.getByText('Job Locations');
    const mapTitle = screen.getByText('Map with job locations');
    const mapDescription = screen.getByText('Interactive map showing active jobs');

    expect(title).toHaveClass('text-gray-800');
    expect(mapTitle).toHaveClass('text-gray-500');
    expect(mapDescription).toHaveClass('text-gray-400');
  });

  it('has responsive design classes', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('h-[420px]');
  });

  it('has proper flex layout', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]');
    const content = screen.getByText('Map with job locations').closest('.flex-1');

    expect(card).toHaveClass('flex', 'flex-col');
    expect(content).toHaveClass('flex-1', 'flex', 'flex-col');
  });

  it('has centered content layout', () => {
    render(<JobLocationsCard />);

    const mapPlaceholder = screen.getByText('Map with job locations').parentElement;
    expect(mapPlaceholder).toHaveClass('items-center', 'justify-center', 'text-center');
  });

  it('has proper spacing between elements', () => {
    render(<JobLocationsCard />);

    const icon = document.querySelector('svg') as SVGElement;
    const mapDescription = screen.getByText('Interactive map showing active jobs');

    // Icon should have margin bottom
    expect(icon).toHaveClass('mb-3');
    // Description should have margin top
    expect(mapDescription).toHaveClass('mt-1');
  });

  it('has correct background colors', () => {
    render(<JobLocationsCard />);

    const mapPlaceholder = screen.getByText('Map with job locations').parentElement;
    expect(mapPlaceholder).toHaveClass('bg-[#F4F5F7]');
  });

  it('has proper border and shadow styling', () => {
    render(<JobLocationsCard />);

    const card = document.querySelector('[data-slot="card"]');
    expect(card).toHaveClass('shadow-sm', 'border-gray-100');
  });

  it('has correct icon color', () => {
    render(<JobLocationsCard />);

    const icon = document.querySelector('svg') as SVGElement;
    expect(icon).toHaveClass('text-[#0EA5E9]');
  });

  it('maintains proper text hierarchy', () => {
    render(<JobLocationsCard />);

    const cardTitle = screen.getByText('Job Locations');
    const mapTitle = screen.getByText('Map with job locations');
    const mapDescription = screen.getByText('Interactive map showing active jobs');

    // Check font sizes
    expect(cardTitle).toHaveClass('text-[15px]');
    expect(mapTitle).toHaveClass('text-[13px]');
    expect(mapDescription).toHaveClass('text-[11px]');
  });

  it('has proper font weights', () => {
    render(<JobLocationsCard />);

    const cardTitle = screen.getByText('Job Locations');
    const mapTitle = screen.getByText('Map with job locations');

    expect(cardTitle).toHaveClass('font-semibold');
    expect(mapTitle).toHaveClass('font-semibold');
  });

  it('has proper text tracking', () => {
    render(<JobLocationsCard />);

    const mapTitle = screen.getByText('Map with job locations');
    expect(mapTitle).toHaveClass('tracking-wide');
  });
});
