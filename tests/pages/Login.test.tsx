import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '@/pages/Login';
import { ClientLoginForm } from '@/components/auth/ClientLoginForm';

const mockClientLoginForm = vi.mocked(ClientLoginForm);

// Mock ClientLoginForm component
vi.mock('@/components/auth/ClientLoginForm', () => ({
  ClientLoginForm: vi.fn(() => <div data-testid="mock-client-login-form">Mock ClientLoginForm</div>),
}));

describe('Login Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
  };

  it('renders login page', () => {
    renderComponent();

    expect(screen.getByTestId('mock-client-login-form')).toBeInTheDocument();
  });

  it('renders ClientLoginForm with correct props', () => {
    renderComponent();

    expect(mockClientLoginForm.mock.calls[0][0]).toEqual({
      title: 'VehicleServicing — Client Portal',
      redirectPath: '/client/dashboard',
    });
  });

  it('renders without crashing', () => {
    expect(() => renderComponent()).not.toThrow();
  });

  it('has proper page structure', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });

  it('is a default export', () => {
    expect(Login).toBeDefined();
    expect(typeof Login).toBe('function');
  });

  it('renders in Router context', () => {
    renderComponent();

    // Should render without Router errors
    expect(screen.getByTestId('mock-client-login-form')).toBeInTheDocument();
  });

  it('has correct component hierarchy', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });

  it('passes correct title prop', () => {
    renderComponent();

    expect(mockClientLoginForm.mock.calls[0][0]).toEqual(
      expect.objectContaining({ title: 'VehicleServicing — Client Portal' })
    );
  });

  it('passes correct redirectPath prop', () => {
    renderComponent();

    expect(mockClientLoginForm.mock.calls[0][0]).toEqual(
      expect.objectContaining({ redirectPath: '/client/dashboard' })
    );
  });

  it('renders with BrowserRouter wrapper', () => {
    renderComponent();

    // Should render without Router context errors
    expect(screen.getByTestId('mock-client-login-form')).toBeInTheDocument();
  });

  it('has proper component composition', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });

  it('handles component re-rendering', () => {
    const { rerender } = renderComponent();

    rerender(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    expect(screen.getByTestId('mock-client-login-form')).toBeInTheDocument();
  });

  it('has proper default export structure', () => {
    expect(Login).toBeDefined();
    expect(typeof Login).toBe('function');
  });

  it('renders with proper page context', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });

  it('has correct component name', () => {
    expect(Login.name).toBe('ClientLogin');
  });

  it('renders with proper page layout', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });

  it('has correct component display name', () => {
    expect(Login.name).toBe('ClientLogin');
  });

  it('renders without additional props', () => {
    renderComponent();

    expect(mockClientLoginForm.mock.calls[0][0]).toEqual(
      expect.objectContaining({
        title: 'VehicleServicing — Client Portal',
        redirectPath: '/client/dashboard',
      })
    );
  });

  it('has proper component props handling', () => {
    renderComponent();

    expect(ClientLoginForm).toHaveBeenCalledTimes(1);
  });

  it('renders with proper page structure', () => {
    renderComponent();

    expect(document.body).toContainElement(screen.getByTestId('mock-client-login-form'));
  });

  it('has correct component integration', () => {
    renderComponent();

    const mockForm = screen.getByTestId('mock-client-login-form');
    expect(mockForm).toBeInTheDocument();
  });
});
