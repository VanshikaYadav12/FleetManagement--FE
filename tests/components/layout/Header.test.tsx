import { render, screen } from '@testing-library/react';
import { Header } from '@/components/layout/Header';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
  });

  it('renders header component', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders breadcrumb navigation', () => {
    render(<Header />);
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders notification button', () => {
    render(<Header />);
    // The notification button doesn't have a label, so we find it by being a button inside header
    const header = screen.getByRole('banner');
    const buttons = header.querySelectorAll('button');
    expect(buttons.length).toBeGreaterThan(0);
  });

  it('renders notification indicator', () => {
    render(<Header />);
    const header = screen.getByRole('banner');
    // Look for the red notification dot
    const notificationDot = header.querySelector('[class*="bg-red-500"]');
    expect(notificationDot).toBeInTheDocument();
  });

  it('renders profile dropdown with Workshop role', () => {
    localStorageMock.getItem.mockReturnValue('workshop');
    render(<Header />);
    expect(screen.getByText('Workshop')).toBeInTheDocument();
    expect(screen.getByText('W')).toBeInTheDocument();
  });

  it('renders aggregator role correctly', () => {
    localStorageMock.getItem.mockReturnValue('aggregator');
    render(<Header />);
    expect(screen.getByText('Aggregator')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders client role correctly', () => {
    localStorageMock.getItem.mockReturnValue('client');
    render(<Header />);
    expect(screen.getByText('Client')).toBeInTheDocument();
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('renders profile dropdown trigger', () => {
    render(<Header />);
    const profileTrigger = screen.getByText('Workshop').closest('button')!;
    expect(profileTrigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(profileTrigger).toHaveAttribute('data-slot', 'dropdown-menu-trigger');
  });

  it('has correct header structure', () => {
    render(<Header />);
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('h-16', 'border-b', 'bg-white');
  });

  it('has breadcrumb with separator', () => {
    render(<Header />);
    const header = screen.getByRole('banner');
    // Breadcrumb separator should be present
    expect(header.querySelector('[data-slot="breadcrumb"]')).toBeInTheDocument();
    expect(header.querySelector('[data-slot="breadcrumb-separator"]')).toBeInTheDocument();
  });

  it('renders without crashing', () => {
    expect(() => render(<Header />)).not.toThrow();
  });

  it('has notification bell icon', () => {
    render(<Header />);
    const header = screen.getByRole('banner');
    // Check for the bell icon (svg element)
    const svgIcon = header.querySelector('svg');
    expect(svgIcon).toBeInTheDocument();
  });

  it('has profile avatar', () => {
    localStorageMock.getItem.mockReturnValue('workshop');
    render(<Header />);
    // Avatar should show 'W' for workshop
    const avatarFallback = screen.getByText('W');
    expect(avatarFallback).toBeInTheDocument();
  });

  it('has correct right section layout', () => {
    render(<Header />);
    const header = screen.getByRole('banner');
    // Right section should have flex layout
    expect(header.querySelector('[class*="flex"]')).toBeInTheDocument();
  });
});
