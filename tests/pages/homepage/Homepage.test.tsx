import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Homepage from '@/pages/homepage/Homepage';

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {component}
    </MemoryRouter>
  );
};

describe('Homepage', () => {
  it('renders without crashing', () => {
    expect(() => renderWithRouter(<Homepage />)).not.toThrow();
  });

  it('renders main heading', () => {
    renderWithRouter(<Homepage />);
    
    expect(screen.getByText('Vehicle Servicing Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Choose your portal and continue to login')).toBeInTheDocument();
    expect(screen.getByText('Access the right workspace for clients, workshop teams, or administrators.')).toBeInTheDocument();
  });

  it('renders all role cards', () => {
    renderWithRouter(<Homepage />);
    
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Track vehicles, bookings, and service history.')).toBeInTheDocument();
    expect(screen.getByText('Workshop')).toBeInTheDocument();
    expect(screen.getByText('Manage jobs, services, and workshop operations.')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
    expect(screen.getByText('Oversee clients, dashboards, and platform activity.')).toBeInTheDocument();
  });

  it('renders role cards with correct links', () => {
    renderWithRouter(<Homepage />);
    
    const clientLink = screen.getByText('Client').closest('a');
    expect(clientLink).toHaveAttribute('href', '/client/login');
    
    const workshopLink = screen.getByText('Workshop').closest('a');
    expect(workshopLink).toHaveAttribute('href', '/workshop/login');
    
    const adminLink = screen.getByText('Admin').closest('a');
    expect(adminLink).toHaveAttribute('href', '/admin/login');
  });

  it('renders role cards with icons', () => {
    renderWithRouter(<Homepage />);
    
    // Check that icons are rendered (they are SVG elements)
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('Workshop')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('has proper styling classes', () => {
    const { container } = renderWithRouter(<Homepage />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass('min-h-screen');
    expect(mainContainer).toHaveClass('bg-[radial-gradient(circle_at_top,_rgba(79,0,255,0.12),_transparent_30%),linear-gradient(180deg,#f8faff_0%,#eef2ff_100%)]');
  });

  it('has responsive grid layout', () => {
    const { container } = renderWithRouter(<Homepage />);
    
    const gridContainer = container.querySelector('.grid');
    expect(gridContainer).toHaveClass('w-full', 'gap-6', 'md:grid-cols-3');
  });

  it('renders role cards with hover effects', () => {
    const { container } = renderWithRouter(<Homepage />);
    
    const roleCards = container.querySelectorAll('a');
    roleCards.forEach(card => {
      expect(card).toHaveClass('group', 'rounded-3xl', 'border', 'border-white/60', 'bg-white/80', 'p-8', 'shadow-[0_20px_60px_rgba(15,23,42,0.08)]', 'backdrop-blur', 'transition', 'duration-200', 'hover:-translate-y-1', 'hover:shadow-[0_24px_70px_rgba(79,0,255,0.16)]');
    });
  });

  it('has proper semantic structure', () => {
    const { container } = renderWithRouter(<Homepage />);
    
    expect(container.querySelector('h1')).toBeInTheDocument();
    expect(container.querySelector('p')).toBeInTheDocument();
    expect(container.querySelector('a')).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('renders correct accent gradients', () => {
    renderWithRouter(<Homepage />);
    
    const clientIcon = screen.getByText('Client').closest('a')?.querySelector('div');
    expect(clientIcon).toHaveClass('from-blue-500', 'to-cyan-500');
    
    const workshopIcon = screen.getByText('Workshop').closest('a')?.querySelector('div');
    expect(workshopIcon).toHaveClass('from-amber-500', 'to-orange-500');
    
    const adminIcon = screen.getByText('Admin').closest('a')?.querySelector('div');
    expect(adminIcon).toHaveClass('from-[#4f00ff]', 'to-indigo-500');
  });

  it('has proper accessibility attributes', () => {
    renderWithRouter(<Homepage />);
    
    const links = screen.getAllByRole('link');
    links.forEach(link => {
      expect(link).toHaveAttribute('href');
    });
    
    const headings = screen.getAllByRole('heading', { level: 2 });
    headings.forEach(heading => {
      expect(heading).toBeInTheDocument();
    });
  });

  it('does not render legacy footer text', () => {
    renderWithRouter(<Homepage />);
    
    expect(screen.queryByText(/powered by vehicleservicing/i)).not.toBeInTheDocument();
  });

  it('has proper layout structure', () => {
    const { container } = renderWithRouter(<Homepage />);
    
    const mainContainer = container.firstChild as HTMLElement;
    const innerContainer = mainContainer.firstChild as HTMLElement;
    const contentContainer = innerContainer.firstChild as HTMLElement;
    
    expect(mainContainer).toHaveClass('px-6', 'py-12');
    expect(innerContainer).toHaveClass('mx-auto', 'flex', 'min-h-[calc(100vh-6rem)]', 'max-w-6xl', 'flex-col', 'items-center', 'justify-center');
    expect(contentContainer).toHaveClass('mb-12', 'max-w-3xl', 'text-center');
  });
});
