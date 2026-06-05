import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import { Eye, EyeOff, Loader2, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLoginMutation, useVerifyOtpMutation } from '@/api/auth';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginFormProps {
  title: string;
  subtitle?: string;
  apiEndpoint: string;
  redirectPath: string;
  portalLabel?: string;
}

function persistAuthAndRedirect(
  payload: { access_token?: string; refresh_token?: string; role?: string },
  redirectPath: string,
  navigate: ReturnType<typeof useNavigate>,
) {
  if (!payload.access_token) return false;
  localStorage.setItem('access_token', payload.access_token);
  if (payload.refresh_token) {
    localStorage.setItem('refresh_token', payload.refresh_token);
  }
  if (payload.role) {
    localStorage.setItem('role', payload.role);
  }
  navigate(redirectPath);
  return true;
}

export function LoginForm({
  title,
  subtitle,
  apiEndpoint,
  redirectPath,
  portalLabel = 'Admin Portal',
}: LoginFormProps) {
  const navigate = useNavigate();

  const [formOpen, setFormOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [apiError, setApiError] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const loginMutation = useLoginMutation(apiEndpoint);
  const verifyOtpMutation = useVerifyOtpMutation();

  useEffect(() => {
    if (!formOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setFormOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [formOpen]);

  const onCredentialsSubmit = handleSubmit((values) => {
    setApiError('');
    loginMutation.mutate(values, {
      onSuccess: (res) => {
        const inner = res?.data;
        if (inner && persistAuthAndRedirect(inner, redirectPath, navigate)) {
          toast.success('Logged in successfully!');
          return;
        }
        toast.success('OTP sent to your email');
        setOtpStep(true);
      },
      onError: (err: unknown) => {
        const message =
          err && typeof err === 'object' && 'response' in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        const msg = message ?? 'Invalid email or password';
        setApiError(msg);
        toast.error(msg);
      },
    });
  });

  const onVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) {
      setOtpError('OTP is required');
      return;
    }
    setOtpError('');
    setApiError('');

    verifyOtpMutation.mutate(
      { email: getValues('email'), otp_code: otp.trim() },
      {
        onSuccess: (res) => {
          const inner = res?.data;
          if (inner && persistAuthAndRedirect(inner, redirectPath, navigate)) {
            toast.success('Logged in successfully!');
            return;
          }
          setApiError('Login failed: No access token received');
        },
        onError: (err: unknown) => {
          const message =
            err && typeof err === 'object' && 'response' in err
              ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
              : undefined;
          const msg = message ?? 'Invalid OTP. Please try again.';
          setApiError(msg);
          toast.error(msg);
        },
      },
    );
  };

  const handleResendOtp = () => {
    setApiError('');
    loginMutation.mutate(getValues(), {
      onSuccess: () => {
        toast.success('OTP resent');
      },
      onError: (err: unknown) => {
        const message =
          err && typeof err === 'object' && 'response' in err
            ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
            : undefined;
        toast.error(message ?? 'Failed to resend OTP');
      },
    });
  };

  const sendingLogin = loginMutation.isPending;
  const verifyingOtp = verifyOtpMutation.isPending;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1a2744 40%, #0f172a 100%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      <nav className="relative z-20 flex items-center justify-between px-8 md:px-14 py-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <span className="text-white font-bold text-xs tracking-wide">VS</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">VehicleServicing.</span>
        </div>

        <div className="relative flex items-center gap-3">
          <button
            ref={btnRef}
            type="button"
            onClick={() => setFormOpen((o) => !o)}
            className="px-5 py-2 rounded-full bg-white text-gray-900 text-sm font-semibold hover:bg-gray-100 transition-colors shadow-sm"
          >
            Sign in
          </button>

          <div
            ref={dropdownRef}
            className={`absolute top-[calc(100%+12px)] right-0 w-100 bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] border border-gray-100 overflow-hidden
              transition-all duration-300 origin-top-right
              ${
                formOpen
                  ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
              }`}
          >
            <div className="flex items-center justify-between px-7 pt-6 pb-0">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gray-900 rounded-md flex items-center justify-center">
                  <span className="text-white font-bold text-[9px]">VS</span>
                </div>
                <span className="text-gray-800 font-semibold text-xs tracking-tight">
                  VehicleServicing.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="px-7 pt-5 pb-7">
              <h2 className="text-3xl font-bold text-gray-900 mb-1">
                {otpStep ? "Verify it's you" : 'Hello again!'}
              </h2>
              <p className="text-xs text-gray-500 mb-6">
                {otpStep
                  ? `We sent a 6-digit code to ${getValues('email')}`
                  : subtitle ?? 'Welcome back. Enter your credentials to sign in.'}
              </p>

              {apiError && (
                <div className="text-xs font-medium text-red-500 bg-red-50 px-3.5 py-2.5 rounded-xl border border-red-100 mb-3">
                  {apiError}
                </div>
              )}

              {!otpStep ? (
                <form onSubmit={onCredentialsSubmit} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <Label
                      htmlFor="email"
                      className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="admin@example.com"
                      {...register('email')}
                      className={`h-11 border-gray-200 text-sm rounded-xl focus-visible:ring-gray-900 focus-visible:border-gray-900 placeholder:text-gray-400 ${
                        errors.email ? 'border-red-400 focus-visible:ring-red-400' : ''
                      }`}
                      disabled={sendingLogin}
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500">{errors.email.message}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="password"
                      className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest"
                    >
                      Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        {...register('password')}
                        className={`h-11 pr-10 border-gray-200 text-sm rounded-xl focus-visible:ring-gray-900 focus-visible:border-gray-900 placeholder:text-gray-400 ${
                          errors.password ? 'border-red-400 focus-visible:ring-red-400' : ''
                        }`}
                        disabled={sendingLogin}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        disabled={sendingLogin}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-red-500">{errors.password.message}</p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={sendingLogin}
                    className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm rounded-full transition-colors"
                  >
                    {sendingLogin ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Signing In...
                      </>
                    ) : (
                      'Continue'
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={onVerifyOtp} noValidate className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label
                        htmlFor="otp"
                        className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest"
                      >
                        One-Time Password
                      </Label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep(false);
                          setOtp('');
                          setOtpError('');
                          setApiError('');
                        }}
                        className="text-[10px] font-semibold text-gray-500 hover:text-gray-900 underline underline-offset-2"
                      >
                        Change Email
                      </button>
                    </div>
                    <Input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      maxLength={6}
                      onChange={(e) => {
                        setOtp(e.target.value.replace(/\D/g, ''));
                        setOtpError('');
                      }}
                      className={`h-11 border-gray-200 text-sm rounded-xl focus-visible:ring-gray-900 focus-visible:border-gray-900 placeholder:text-gray-400 tracking-[0.35em] font-semibold ${
                        otpError ? 'border-red-400 focus-visible:ring-red-400' : ''
                      }`}
                      disabled={verifyingOtp}
                    />
                    {otpError && <p className="text-xs text-red-500">{otpError}</p>}
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-xs text-gray-400">Didn't receive it?</span>
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={sendingLogin}
                        className="text-xs font-semibold text-gray-700 hover:text-gray-900 underline underline-offset-2"
                      >
                        Resend OTP
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={verifyingOtp}
                    className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm rounded-full transition-colors"
                  >
                    {verifyingOtp ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      'Verify & Sign In'
                    )}
                  </Button>
                </form>
              )}

              <p className="text-[10px] text-center text-gray-400 mt-5">
                Powered by VehicleServicing
              </p>
            </div>
          </div>
        </div>
      </nav>

      <div className="relative z-10 flex flex-col justify-center min-h-[calc(100vh-88px)] px-8 md:px-14 pb-20">
        <div className="max-w-xl">
          <p className="text-white/50 text-sm font-medium uppercase tracking-[0.2em] mb-6">
            {portalLabel}
          </p>
          <h1 className="text-6xl md:text-7xl font-bold text-white leading-[1.05] mb-6">{title}</h1>
          <p className="text-white/60 text-base leading-relaxed max-w-sm mb-10">
            Manage your entire fleet — vehicles, service history, billing, and reports — all in one
            unified platform.
          </p>
        </div>
      </div>
    </div>
  );
}
