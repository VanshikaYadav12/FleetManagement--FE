import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ClientLoginForm } from '@/components/auth/ClientLoginForm';
import { apiClient } from '@/api/apiClient';

// Mock the apiClient module
vi.mock('@/api/apiClient', () => ({
  apiClient: {
    post: vi.fn(),
  },
}));

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate,
}));

describe('ClientLoginForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  const renderComponent = (props = {}) => {
    const defaultProps = {
      title: 'Client Login',
      subtitle: 'Enter your phone number to continue',
      redirectPath: '/client/dashboard',
    };

    return render(
      <BrowserRouter>
        <ClientLoginForm {...defaultProps} {...props} />
      </BrowserRouter>
    );
  };

  it('renders login form with title and subtitle', () => {
    renderComponent();

    expect(screen.getByText('Client Login')).toBeInTheDocument();
    expect(screen.getByText('Enter your phone number to continue')).toBeInTheDocument();
    expect(screen.getByText('VS')).toBeInTheDocument();
    expect(screen.getByText('Powered by VehicleServicing')).toBeInTheDocument();
  });

  it('renders phone number input field', () => {
    renderComponent();

    expect(screen.getByLabelText('Phone Number')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter phone number')).toBeInTheDocument();
    expect(screen.getByText('🇮🇳')).toBeInTheDocument();
    expect(screen.getByText('+91')).toBeInTheDocument();
  });

  it('validates phone number - empty input', async () => {
    renderComponent();

    const sendButton = screen.getByText('Send OTP');
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    });
  });

  it('validates phone number - invalid format', async () => {
    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '123' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
    });
  });

  it('validates phone number - too short', async () => {
    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '12345' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
    });
  });

  it('validates phone number - too long', async () => {
    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '1234567890123456' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter a valid phone number')).toBeInTheDocument();
    });
  });

  it('accepts valid phone number', async () => {
    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.queryByText('Please enter a valid phone number')).not.toBeInTheDocument();
    });
  });

  it('sends OTP successfully', async () => {
    const mockPost = vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/otp/send', {
        phone_number: '9876543210',
        country_code: '+91',
      });
      expect(toast.success).toHaveBeenCalledWith('OTP sent successfully');
      expect(screen.getByText('Enter OTP')).toBeInTheDocument();
    });
  });

  it('handles OTP send failure', async () => {
    vi.mocked(apiClient.post).mockRejectedValue({
      response: {
        data: {
          message: 'Phone number not registered',
        },
      },
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Phone number not registered');
      expect(screen.getByText('Phone number not registered')).toBeInTheDocument();
    });
  });

  it('shows OTP field after successful OTP send', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter 6-digit OTP')).toBeInTheDocument();
      expect(screen.getByText('Change Number')).toBeInTheDocument();
      expect(screen.getByText('Resend OTP')).toBeInTheDocument();
      expect(screen.getByText('Verify & Sign In')).toBeInTheDocument();
    });
  });

  it('validates OTP - empty input', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Enter OTP')).toBeInTheDocument();
    });

    const verifyButton = screen.getByText('Verify & Sign In');
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(screen.getByText('OTP is required')).toBeInTheDocument();
    });
  });

  it('verifies OTP successfully', async () => {
    const mockPost = vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({
        data: {
          data: {
            access_token: 'test-access-token',
            refresh_token: 'test-refresh-token',
            role: 'client',
          },
        },
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');
    const verifyButton = screen.getByText('Verify & Sign In');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/otp/verify', {
        phone_number: '9876543210',
        country_code: '+91',
        otp_code: '123456',
      });
      expect(toast.success).toHaveBeenCalledWith('Logged in successfully!');
      expect(localStorage.getItem('access_token')).toBe('test-access-token');
      expect(localStorage.getItem('refresh_token')).toBe('test-refresh-token');
      expect(localStorage.getItem('role')).toBe('client');
      expect(mockNavigate).toHaveBeenCalledWith('/client/dashboard');
    });
  });

  it('verifies OTP successfully when no refresh token is returned', async () => {
    const mockPost = vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({
        data: {
          data: {
            access_token: 'access-without-refresh',
            role: 'client',
          },
        },
      });

    renderComponent();

    fireEvent.change(screen.getByPlaceholderText('Enter phone number'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByText('Send OTP'));

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter 6-digit OTP'), { target: { value: '123456' } });
    fireEvent.click(screen.getByText('Verify & Sign In'));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/otp/verify', expect.objectContaining({
        otp_code: '123456',
      }));
      expect(localStorage.getItem('access_token')).toBe('access-without-refresh');
      expect(localStorage.getItem('refresh_token')).toBeNull();
      expect(mockNavigate).toHaveBeenCalledWith('/client/dashboard');
    });
  });

  it('handles OTP verification failure', async () => {
    vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockRejectedValueOnce({
        response: {
          data: {
            message: 'Invalid OTP',
          },
        },
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');
    const verifyButton = screen.getByText('Verify & Sign In');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Invalid OTP');
      expect(screen.getByText('Invalid OTP')).toBeInTheDocument();
    });
  });

  it('uses default OTP error message when verification fails without an API message', async () => {
    vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockRejectedValueOnce(new Error('Verify failed'));

    renderComponent();

    fireEvent.change(screen.getByPlaceholderText('Enter phone number'), { target: { value: '9876543210' } });
    fireEvent.click(screen.getByText('Send OTP'));

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('Enter 6-digit OTP'), { target: { value: '123456' } });
    fireEvent.click(screen.getByText('Verify & Sign In'));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith('Invalid OTP. Please try again.');
      expect(screen.getByText('Invalid OTP. Please try again.')).toBeInTheDocument();
    });
  });

  it('handles missing access token in response', async () => {
    vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({
        data: {
          data: {},
        },
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');
    const verifyButton = screen.getByText('Verify & Sign In');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(screen.getByText('Login failed: No access token received')).toBeInTheDocument();
    });
  });

  it('allows changing phone number after OTP sent', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Change Number')).toBeInTheDocument();
    });

    const changeNumberButton = screen.getByText('Change Number');
    fireEvent.click(changeNumberButton);

    await waitFor(() => {
      expect(screen.getByText('Send OTP')).toBeInTheDocument();
      expect(screen.queryByText('Enter OTP')).not.toBeInTheDocument();
      expect(phoneInput).toHaveValue('9876543210');
      expect(phoneInput).not.toBeDisabled();
    });
  });

  it('resends OTP', async () => {
    const mockPost = vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Resend OTP')).toBeInTheDocument();
    });

    const resendButton = screen.getByText('Resend OTP');
    fireEvent.click(resendButton);

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledTimes(2);
      expect(toast.success).toHaveBeenCalledTimes(2);
    });
  });

  it('shows loading state while sending OTP', async () => {
    let resolvePromise: (value: any) => void = () => {};
    vi.mocked(apiClient.post).mockImplementation(() => {
      return new Promise((resolve) => {
        resolvePromise = resolve;
      });
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Sending OTP...')).toBeInTheDocument();
      expect(sendButton).toBeDisabled();
      expect(phoneInput).toBeDisabled();
    });

    // Resolve the promise
    resolvePromise({ status: 200 });

    await waitFor(() => {
      expect(screen.queryByText('Sending OTP...')).not.toBeInTheDocument();
      expect(sendButton).not.toBeDisabled();
    });
  });

  it('shows loading state while verifying OTP', async () => {
    let resolvePromise: (value: any) => void = () => {};
    vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockImplementation(() => {
        return new Promise((resolve) => {
          resolvePromise = resolve;
        });
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');
    const verifyButton = screen.getByText('Verify & Sign In');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(screen.getByText('Verifying...')).toBeInTheDocument();
      expect(verifyButton).toBeDisabled();
      expect(otpInput).toBeDisabled();
    });

    // Resolve the promise
    resolvePromise({
      data: {
        data: {
          access_token: 'test-access-token',
          refresh_token: 'test-refresh-token',
          role: 'client',
        },
      },
    });

    await waitFor(() => {
      expect(screen.queryByText('Verifying...')).not.toBeInTheDocument();
    });
  });

  it('clears errors when user starts typing', async () => {
    renderComponent();

    const sendButton = screen.getByText('Send OTP');
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    });

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    fireEvent.change(phoneInput, { target: { value: '9' } });

    expect(screen.queryByText('Phone number is required')).not.toBeInTheDocument();
  });

  it('handles Enter key on phone input', async () => {
    const mockPost = vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.keyDown(phoneInput, { key: 'Enter' });

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/otp/send', {
        phone_number: '9876543210',
        country_code: '+91',
      });
    });
  });

  it('handles Enter key on OTP input', async () => {
    const mockPost = vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({
        data: {
          data: {
            access_token: 'test-access-token',
            refresh_token: 'test-refresh-token',
            role: 'client',
          },
        },
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.keyDown(otpInput, { key: 'Enter' });

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith('/auth/otp/verify', {
        phone_number: '9876543210',
        country_code: '+91',
        otp_code: '123456',
      });
    });
  });

  it('filters non-digit characters from phone input', () => {
    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');

    fireEvent.change(phoneInput, { target: { value: '987-654-3210' } });

    expect(phoneInput).toHaveValue('9876543210');
  });

  it('filters non-digit characters from OTP input', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');

    fireEvent.change(otpInput, { target: { value: '123-456' } });

    expect(otpInput).toHaveValue('123456');
  });

  it('limits OTP input to 6 characters', async () => {
    vi.mocked(apiClient.post).mockResolvedValue({
      status: 200,
    });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');

    fireEvent.change(otpInput, { target: { value: '123456789' } });

    expect(otpInput).toHaveValue('123456');
  });

  it('renders without subtitle', () => {
    renderComponent({ subtitle: undefined });

    expect(screen.getByText('Client Login')).toBeInTheDocument();
    expect(screen.queryByText('Enter your phone number to continue')).not.toBeInTheDocument();
  });

  it('stores tokens in localStorage on successful login', async () => {
    vi.mocked(apiClient.post)
      .mockResolvedValueOnce({ status: 200 })
      .mockResolvedValueOnce({
        data: {
          data: {
            access_token: 'test-access-token',
            refresh_token: 'test-refresh-token',
            role: 'client',
          },
        },
      });

    renderComponent();

    const phoneInput = screen.getByPlaceholderText('Enter phone number');
    const sendButton = screen.getByText('Send OTP');

    fireEvent.change(phoneInput, { target: { value: '9876543210' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(screen.getByLabelText('Enter OTP')).toBeInTheDocument();
    });

    const otpInput = screen.getByPlaceholderText('Enter 6-digit OTP');
    const verifyButton = screen.getByText('Verify & Sign In');

    fireEvent.change(otpInput, { target: { value: '123456' } });
    fireEvent.click(verifyButton);

    await waitFor(() => {
      expect(localStorage.getItem('access_token')).toBe('test-access-token');
      expect(localStorage.getItem('refresh_token')).toBe('test-refresh-token');
      expect(localStorage.getItem('role')).toBe('client');
    });
  });
});
