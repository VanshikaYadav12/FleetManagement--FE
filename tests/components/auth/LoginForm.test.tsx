import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { LoginForm } from '@/components/auth/LoginForm';

const mockPost = vi.fn();

vi.mock('@/api/apiClient', () => ({
  apiClient: {
    post: (...args: unknown[]) => mockPost(...args),
  },
}));

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock toast
vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <MemoryRouter>
      {component}
    </MemoryRouter>
  );
};

describe('LoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    mockPost.mockResolvedValue({
      data: {
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'test',
        },
      },
    });
  });

  it('renders login form correctly', () => {
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    expect(screen.getByText('Test Portal')).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText('Remember me')).toBeInTheDocument();
    expect(screen.getByText('Forgot Password?')).toBeInTheDocument();
    expect(screen.getByText('Powered by VehicleServicing')).toBeInTheDocument();
  });

  it('renders without an optional subtitle', () => {
    renderWithRouter(<LoginForm
      title="Test Portal"
      apiEndpoint="/auth/login"
      redirectPath="/dashboard"
    />);

    expect(screen.getByText('Test Portal')).toBeInTheDocument();
    expect(screen.queryByText('Enter your credentials')).not.toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Email is required')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    });
  });

  it('shows validation error for invalid email', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    await user.type(emailInput, 'invalid-email');
    await user.type(passwordInput, 'password');
    
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument();
    });
  });

  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const passwordInput = screen.getByLabelText(/password/i);
    const toggleButton = screen.getByRole('button', { name: '' }); // Eye icon button
    
    expect(passwordInput).toHaveAttribute('type', 'password');
    
    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');
    
    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('handles successful login', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(localStorageMock.setItem).toHaveBeenCalled();
    }, { timeout: 3000 });
  });

  it('handles login error with invalid credentials', async () => {
    mockPost.mockRejectedValueOnce({ response: { data: { message: 'Invalid email or password' } } });
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    
    await user.type(emailInput, 'wrong@example.com');
    await user.type(passwordInput, 'wrongpassword');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
  });

  it('handles network error', async () => {
    mockPost.mockRejectedValueOnce(new Error('Network error'));
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
  });

  it('shows an API error when login succeeds without an access token', async () => {
    mockPost.mockResolvedValueOnce({ data: { data: { refresh_token: 'refresh-only', role: 'admin' } } });
    const user = userEvent.setup();
    renderWithRouter(<LoginForm
      title="Test Portal"
      apiEndpoint="/auth/login"
      redirectPath="/dashboard"
    />);

    await user.type(screen.getByLabelText(/email/i), 'test@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByText('Login failed: No access token received')).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('handles remember me checkbox', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const rememberMeCheckbox = screen.getByRole('checkbox', { name: /remember me/i });
    
    expect(rememberMeCheckbox).not.toBeChecked();
    
    await user.click(rememberMeCheckbox);
    expect(rememberMeCheckbox).toBeChecked();
    
    await user.click(rememberMeCheckbox);
    expect(rememberMeCheckbox).not.toBeChecked();
  });

  it('disables form inputs during submission', async () => {
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    
    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password');
    
    mockPost.mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve({
      data: {
        data: {
          access_token: 'mock-access-token',
          refresh_token: 'mock-refresh-token',
          role: 'test',
        },
      },
    }), 300)));
    
    await user.click(submitButton);
    
    // Check that inputs are disabled during submission
    expect(emailInput).toBeDisabled();
    expect(passwordInput).toBeDisabled();
    expect(submitButton).toBeDisabled();
  });

  it('clears API error when user starts typing', async () => {
    mockPost.mockRejectedValueOnce({ response: { data: { message: 'Invalid email or password' } } });
    const user = userEvent.setup();
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    await user.type(screen.getByLabelText(/email/i), 'wrong@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpassword');
    await user.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
    });
    
    // Now type in email field
    const emailInput = screen.getByLabelText(/email/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'test@example.com');
    
    await waitFor(() => {
      expect(screen.queryByText('Invalid email or password')).not.toBeInTheDocument();
    });
  });

  it('has proper form structure', () => {
    const { container } = renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    expect(container.querySelector('form')).toBeInTheDocument();
    expect(container.querySelector('input[type="email"]')).toBeInTheDocument();
    expect(container.querySelector('input[type="password"]')).toBeInTheDocument();
    expect(container.querySelector('input[type="checkbox"]')).toBeInTheDocument();
    expect(container.querySelector('button[type="submit"]')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    renderWithRouter(<LoginForm 
      title="Test Portal" 
      apiEndpoint="/auth/login" 
      redirectPath="/dashboard" 
    />);
    
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /sign in/i });
    
    expect(emailInput).toHaveAttribute('type', 'email');
    expect(passwordInput).toHaveAttribute('type', 'password');
    expect(submitButton).toHaveAttribute('type', 'submit');
  });
});
