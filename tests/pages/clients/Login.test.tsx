import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ClientLogin from '@/pages/clients/Login2';
import { server } from '../../mocks/server';
import { http } from 'msw';
import { toast } from 'react-hot-toast';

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

describe('ClientLogin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.getItem.mockReturnValue(null);
    mockPost.mockImplementation((url: string) => {
      if (url.includes('/auth/otp/verify')) {
        return Promise.resolve({
          data: {
            data: {
              access_token: 'client-access-token',
              refresh_token: 'client-refresh-token',
              role: 'client',
            },
          },
        });
      }

      return Promise.resolve({ status: 200 });
    });
  });

  it('renders client login form correctly', () => {
    renderWithRouter(<ClientLogin />);
    
    expect(screen.getByText('VehicleServicing — Client Portal')).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send otp/i })).toBeInTheDocument();
    expect(screen.getByText('Powered by VehicleServicing')).toBeInTheDocument();
    expect(screen.getByText('🇮🇳')).toBeInTheDocument();
    expect(screen.getByText('+91')).toBeInTheDocument();
  });

  it('shows phone number validation error for empty phone', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    await user.click(sendOtpButton);
    
    expect(screen.getByText('Phone number is required')).toBeInTheDocument();
  });

  it('shows phone number validation error for invalid phone', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    await user.type(phoneInput, '123');
    
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    await user.click(sendOtpButton);
    
    expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
  });

  it('handles successful OTP sending', async () => {
    // Mock OTP send success
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('OTP sent successfully');
    });
    
    // OTP field should appear
    expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /verify & sign in/i })).toBeInTheDocument();
    expect(screen.getByText('Change Number')).toBeInTheDocument();
  });

  it('handles OTP sending failure', async () => {
    mockPost.mockRejectedValueOnce({ response: { data: { message: 'Failed to send OTP' } } });
    // Mock OTP send failure
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(
          JSON.stringify({ message: 'Failed to send OTP' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByText('Failed to send OTP')).toBeInTheDocument();
      expect(toast.error).toHaveBeenCalledWith('Failed to send OTP');
    });
  });

  it('shows OTP validation error for empty OTP', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const verifyButton = screen.getByRole('button', { name: /verify & sign in/i });
    await user.click(verifyButton);
    
    expect(screen.getByText('OTP is required')).toBeInTheDocument();
  });

  it('handles successful OTP verification', async () => {
    // Mock OTP verification success
    server.use(
      http.post('/auth/otp/verify', () => {
        return Response.json({
          data: {
            access_token: 'client-access-token',
            refresh_token: 'client-refresh-token',
            role: 'client'
          }
        });
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const otpInput = screen.getByLabelText(/enter otp/i);
    const verifyButton = screen.getByRole('button', { name: /verify & sign in/i });
    
    await user.type(otpInput, '123456');
    await user.click(verifyButton);
    
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalledWith('Logged in successfully!');
      expect(localStorageMock.setItem).toHaveBeenCalledWith('access_token', 'client-access-token');
      expect(localStorageMock.setItem).toHaveBeenCalledWith('role', 'client');
      expect(mockNavigate).toHaveBeenCalledWith('/client/dashboard');
    });
  });

  it('handles OTP verification failure', async () => {
    mockPost
      .mockResolvedValueOnce({ status: 200 })
      .mockRejectedValueOnce({ response: { data: { message: 'Invalid OTP' } } });
    // Mock OTP verification failure
    server.use(
      http.post('/auth/otp/verify', () => {
        return new Response(
          JSON.stringify({ message: 'Invalid OTP' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const otpInput = screen.getByLabelText(/enter otp/i);
    const verifyButton = screen.getByRole('button', { name: /verify & sign in/i });
    
    await user.type(otpInput, '123456');
    await user.click(verifyButton);
    
    await waitFor(() => {
      expect(screen.getByText('Invalid OTP')).toBeInTheDocument();
      expect(toast.error).toHaveBeenCalledWith('Invalid OTP');
    });
  });

  it('handles change number functionality', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const changeNumberButton = screen.getByRole('button', { name: /change number/i });
    await user.click(changeNumberButton);
    
    // Should go back to phone input state
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/enter otp/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /verify & sign in/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Change Number')).not.toBeInTheDocument();
  });

  it('disables inputs during OTP sending', async () => {
    mockPost.mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve({ status: 200 }), 300)));
    // Mock slow OTP sending
    server.use(
      http.post('/auth/otp/send', async () => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return new Response(null, { status: 200 });
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    // Check loading state
    expect(screen.getByText('Sending OTP...')).toBeInTheDocument();
    expect(phoneInput).toBeDisabled();
    expect(sendOtpButton).toBeDisabled();
  });

  it('disables inputs during OTP verification', async () => {
    mockPost
      .mockResolvedValueOnce({ status: 200 })
      .mockImplementationOnce(() => new Promise(resolve => setTimeout(() => resolve({
        data: {
          data: {
            access_token: 'client-access-token',
            refresh_token: 'client-refresh-token',
            role: 'client',
          },
        },
      }), 300)));
    // Mock slow OTP verification
    server.use(
      http.post('/auth/otp/verify', async () => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return Response.json({
          data: {
            access_token: 'client-access-token',
            refresh_token: 'client-refresh-token',
            role: 'client'
          }
        });
      })
    );

    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const otpInput = screen.getByLabelText(/enter otp/i);
    const verifyButton = screen.getByRole('button', { name: /verify & sign in/i });
    
    await user.type(otpInput, '123456');
    await user.click(verifyButton);
    
    // Check loading state
    expect(screen.getByText('Verifying...')).toBeInTheDocument();
    expect(otpInput).toBeDisabled();
    expect(verifyButton).toBeDisabled();
  });

  it('filters non-numeric characters from phone input', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    
    await user.type(phoneInput, '987-654-3210');
    
    expect(phoneInput).toHaveValue('9876543210');
  });

  it('filters non-numeric characters from OTP input', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const otpInput = screen.getByLabelText(/enter otp/i);
    
    await user.type(otpInput, '12a45b6');
    
    expect(otpInput).toHaveValue('12456');
  });

  it('handles Enter key press on phone input', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    
    await user.type(phoneInput, '9876543210');
    await user.keyboard('{Enter}');
    
    // Should trigger OTP sending
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
  });

  it('handles Enter key press on OTP input', async () => {
    const user = userEvent.setup();
    renderWithRouter(<ClientLogin />);
    
    // First send OTP to show OTP field
    server.use(
      http.post('/auth/otp/send', () => {
        return new Response(null, { status: 200 });
      })
    );
    
    const phoneInput = screen.getByLabelText(/phone number/i);
    const sendOtpButton = screen.getByRole('button', { name: /send otp/i });
    
    await user.type(phoneInput, '9876543210');
    await user.click(sendOtpButton);
    
    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument();
    });
    
    const otpInput = screen.getByLabelText(/enter otp/i);
    
    await user.type(otpInput, '123456');
    await user.keyboard('{Enter}');
    
    // Should trigger OTP verification
    expect(toast.success).toHaveBeenCalled();
  });
});
