import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import WorkshopDashboard from '@/pages/workshop/Dashboard';

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {component}
    </MemoryRouter>
  );
};

describe('WorkshopDashboard', () => {
  it('renders without crashing', () => {
    expect(() => renderWithRouter(<WorkshopDashboard />)).not.toThrow();
  });

  it('renders workshop layout', () => {
    renderWithRouter(<WorkshopDashboard />);
    expect(screen.getByRole('heading', { name: 'Workshop Dashboard' })).toBeInTheDocument();
  });

  it('has proper page structure', () => {
    const { container } = renderWithRouter(<WorkshopDashboard />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });

  it('renders workshop dashboard interface', () => {
    renderWithRouter(<WorkshopDashboard />);
    
    expect(screen.getByText(/manage all your workshop-related activities/i)).toBeInTheDocument();
  });

  it('has correct routing setup', () => {
    renderWithRouter(<WorkshopDashboard />);
    
    expect(screen.getByRole('heading', { name: 'Workshop Dashboard' })).toBeInTheDocument();
  });

  it('displays workshop dashboard content', () => {
    renderWithRouter(<WorkshopDashboard />);
    
    expect(screen.getByText(/AI damage scans/i)).toBeInTheDocument();
  });

  it('has proper semantic structure', () => {
    const { container } = renderWithRouter(<WorkshopDashboard />);
    
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toBeInTheDocument();
    expect(mainContainer.tagName).toBe('DIV');
  });
});
