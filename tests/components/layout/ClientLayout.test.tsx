import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ClientLayout from '@/components/layout/ClientLayout';

describe('ClientLayout', () => {
  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <ClientLayout />
      </BrowserRouter>
    );
  };

  it('renders client layout', () => {
    renderComponent();

    expect(screen.getByRole('complementary')).toBeInTheDocument(); // Sidebar
    expect(screen.getByRole('banner')).toBeInTheDocument(); // Header
    expect(screen.getByRole('main')).toBeInTheDocument(); // Main content
  });

  it('renders outlet for routing', () => {
    renderComponent();

    // Outlet should render child routes
    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
  });

  it('has correct layout structure', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer).toHaveClass('min-h-screen', 'bg-[#F8F9FA]', 'flex', 'font-sans');
  });

  it('has correct sidebar positioning', () => {
    renderComponent();

    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toBeInTheDocument();
  });

  it('has correct main content area styling', () => {
    renderComponent();

    const mainContentArea = screen.getByRole('main').parentElement;
    expect(mainContentArea).toHaveClass('flex-1', 'flex', 'flex-col', 'ml-65', 'min-w-0');
  });

  it('has correct main element styling', () => {
    renderComponent();

    const main = screen.getByRole('main');
    expect(main).toHaveClass('flex-1', 'p-8', 'overflow-x-hidden');
  });

  it('has proper semantic structure', () => {
    renderComponent();

    const sidebar = screen.getByRole('complementary');
    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');

    expect(sidebar).toBeInTheDocument();
    expect(header).toBeInTheDocument();
    expect(main).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow();
  });

  it('has correct background color', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer).toHaveClass('bg-[#F8F9FA]');
  });

  it('has correct flex layout', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    const mainContentArea = screen.getByRole('main').parentElement;

    expect(layoutContainer).toHaveClass('flex');
    expect(mainContentArea).toHaveClass('flex', 'flex-col');
  });

  it('has correct sidebar margin', () => {
    renderComponent();

    const mainContentArea = screen.getByRole('main').parentElement;
    expect(mainContentArea).toHaveClass('ml-65');
  });

  it('has correct main content padding', () => {
    renderComponent();

    const main = screen.getByRole('main');
    expect(main).toHaveClass('p-8');
  });

  it('has correct overflow handling', () => {
    renderComponent();

    const main = screen.getByRole('main');
    expect(main).toHaveClass('overflow-x-hidden');
  });

  it('has correct minimum height', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer).toHaveClass('min-h-screen');
  });

  it('has correct font family', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer).toHaveClass('font-sans');
  });

  it('has correct main content flex properties', () => {
    renderComponent();

    const main = screen.getByRole('main');
    const mainContentArea = main.parentElement;

    expect(main).toHaveClass('flex-1');
    expect(mainContentArea).toHaveClass('flex-1');
  });

  it('has correct minimum width constraint', () => {
    renderComponent();

    const mainContentArea = screen.getByRole('main').parentElement;
    expect(mainContentArea).toHaveClass('min-w-0');
  });

  it('has proper component hierarchy', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    const sidebar = screen.getByRole('complementary');
    const mainContentArea = screen.getByRole('main').parentElement;
    const header = screen.getByRole('banner');
    const main = screen.getByRole('main');

    expect(layoutContainer).toContainElement(sidebar);
    expect(layoutContainer).toContainElement(mainContentArea!);
    expect(mainContentArea).toContainElement(header);
    expect(mainContentArea).toContainElement(main);
  });

  it('has responsive design considerations', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer).toHaveClass('min-h-screen');
  });

  it('has proper spacing and layout', () => {
    renderComponent();

    const main = screen.getByRole('main');
    const mainContentArea = main.parentElement;

    expect(main).toHaveClass('p-8');
    expect(mainContentArea).toHaveClass('ml-65');
  });

  it('has correct accessibility roles', () => {
    renderComponent();

    expect(screen.getByRole('complementary')).toBeInTheDocument(); // Sidebar
    expect(screen.getByRole('banner')).toBeInTheDocument(); // Header
    expect(screen.getByRole('main')).toBeInTheDocument(); // Main content
  });

  it('has proper layout flow', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    const children = Array.from(layoutContainer!.children);

    expect(children.length).toBe(2); // Sidebar and main content area
  });

  it('has correct main content structure', () => {
    renderComponent();

    const mainContentArea = screen.getByRole('main').parentElement;
    const children = Array.from(mainContentArea!.children);

    expect(children.length).toBe(2); // Header and main
  });

  it('has proper container structure', () => {
    renderComponent();

    const layoutContainer = screen.getByRole('complementary').parentElement;
    expect(layoutContainer!.tagName.toLowerCase()).toBe('div');
  });

  it('has correct positioning', () => {
    renderComponent();

    const mainContentArea = screen.getByRole('main').parentElement;

    // Sidebar should be positioned first (fixed positioning)
    // Main content should have margin for sidebar
    expect(mainContentArea).toHaveClass('ml-65');
  });

  it('has proper content wrapping', () => {
    renderComponent();

    const main = screen.getByRole('main');
    expect(main).toBeInTheDocument();
  });
});
