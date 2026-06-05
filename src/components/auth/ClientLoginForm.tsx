import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, X } from 'lucide-react';
import { toast } from "react-hot-toast";

const INDIA = { code: '+91', flag: '🇮🇳', label: 'IN' };

interface ClientLoginFormProps {
  title: string;
  subtitle?: string;
  redirectPath: string;
}

export function ClientLoginForm({ redirectPath }: ClientLoginFormProps) {
  const [formOpen, setFormOpen] = useState(false);

  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [apiError, setApiError] = useState('');

  const dropdownRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Close on outside click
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

  const navigate = useNavigate();

  const validatePhone = () => {
    if (!phone.trim()) {
      setPhoneError('Phone number is required');
      return false;
    }
    if (!/^\d{6,15}$/.test(phone.trim())) {
      setPhoneError('Please enter a valid phone number');
      return false;
    }
    setPhoneError('');
    return true;
  };

  

  const handleSendOtp = async () => {
    if (!validatePhone()) return;
    setApiError('');
    setSendingOtp(true);
    try {
        
  const response =     await apiClient.post('/auth/otp/send', {
        phone_number: `${phone.trim()}`,
        country_code: `${INDIA.code}`,
        role: 'client'
      });
   if(response.status===200){
     setOtpSent(true);
     toast.success("OTP sent successfully");
   }
   
  
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } };
      const msg = e.response?.data?.message || 'Failed to send OTP. Please try again.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setOtpError('OTP is required');
      return;
    }
    setOtpError('');
    setApiError('');
    setVerifyingOtp(true);
    try {
      const response = await apiClient.post('/auth/otp/verify', {
        phone_number: `${phone.trim()}`,
        country_code: `${INDIA.code}`,
        otp_code: otp.trim(),
      });
      if (response.data.data?.access_token) {
        toast.success('Logged in successfully!');
        localStorage.setItem('access_token', response.data.data.access_token);
        localStorage.setItem('role', response.data.data.role);
        if (response.data.data.refresh_token) {
          localStorage.setItem('refresh_token', response.data.data.refresh_token);
        }
        navigate(redirectPath);
      } else {
        setApiError('Login failed: No access token received');
      }
    } catch (err) {
      const e = err as { response?: { data?: { message?: string } } };
      const msg = e.response?.data?.message || 'Invalid OTP. Please try again.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const handleSubmit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (otpSent) {
      void handleVerifyOtp();
    } else {
      void handleSendOtp();
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* ── Full-screen hero background ── */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1a2744 40%, #0f172a 100%)',
        }}
      >
        {/* Subtle dot texture */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* ── Top Navbar ── */}
      <nav className="relative z-20 flex items-center justify-between px-8 md:px-14 py-6">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/10 border border-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <span className="text-white font-bold text-xs tracking-wide">FM</span>
          </div>
          <span className="text-white font-semibold text-lg tracking-tight">Fleet Management.</span>
        </div>

        

        {/* Sign in button + dropdown anchor */}
        <div className="relative flex items-center gap-3">
          <button
            ref={btnRef}
            onClick={() => setFormOpen((o) => !o)}
            className="px-5 py-2 rounded-full bg-white text-gray-900 text-sm font-semibold hover:bg-gray-100 transition-colors shadow-sm"
          >
            Sign in
          </button>

          {/* ── Dropdown modal ── */}
          <div
            ref={dropdownRef}
            className={`absolute top-[calc(100%+12px)] right-0 w-100 bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.35)] border border-gray-100 overflow-hidden
              transition-all duration-300 origin-top-right
              ${formOpen
                ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 scale-95 -translate-y-2 pointer-events-none'
              }`}
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-7 pt-6 pb-0">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gray-900 rounded-md flex items-center justify-center">
                  <span className="text-white font-bold text-[9px]">FM</span>
                </div>
                <span className="text-gray-800 font-semibold text-xs tracking-tight">Fleet Management.</span>
              </div>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Modal body */}
            <div className="px-7 pt-5 pb-7">
              <h2 className="text-3xl font-bold text-gray-900 mb-1">Hello again!</h2>
              <p className="text-xs text-gray-500 mb-6">
                Welcome back to Fleet Management. Fill your details to sign in.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {apiError && (
                  <div className="text-xs font-medium text-red-500 bg-red-50 px-3.5 py-2.5 rounded-xl border border-red-100">
                    {apiError}
                  </div>
                )}

                {/* Phone Number */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone" className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                    Phone Number
                  </Label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1.5 h-11 px-3 border border-gray-200 rounded-xl bg-gray-50 text-sm text-gray-600 select-none cursor-not-allowed min-w-20">
                      <span>{INDIA.flag}</span>
                      <span className="font-semibold text-xs">{INDIA.code}</span>
                    </div>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '')); setPhoneError(''); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') void handleSendOtp(); }}
                      className={`h-11 border-gray-200 text-sm rounded-xl flex-1 focus-visible:ring-gray-900 focus-visible:border-gray-900 placeholder:text-gray-400 ${
                        phoneError ? 'border-red-400 focus-visible:ring-red-400' : ''
                      }`}
                      disabled={otpSent || sendingOtp}
                    />
                  </div>
                  {phoneError && <p className="text-xs text-red-500">{phoneError}</p>}
                </div>

                {/* OTP Field — shown after OTP is sent */}
                {otpSent && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="otp" className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
                        One-Time Password
                      </Label>
                      <button
                        type="button"
                        onClick={() => { setOtpSent(false); setOtp(''); setOtpError(''); setApiError(''); }}
                        className="text-[10px] font-semibold text-gray-500 hover:text-gray-900 underline underline-offset-2"
                      >
                        Change Number
                      </button>
                    </div>
                    <Input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      placeholder="Enter 6-digit OTP"
                      value={otp}
                      maxLength={6}
                      onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setOtpError(''); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') void handleVerifyOtp(); }}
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
                        onClick={handleSendOtp}
                        disabled={sendingOtp}
                        className="text-xs font-semibold text-gray-700 hover:text-gray-900 underline underline-offset-2"
                      >
                        Resend OTP
                      </button>
                    </div>
                  </div>
                )}

                {/* CTA */}
                <Button
                  type="submit"
                  disabled={sendingOtp || verifyingOtp}
                  className="w-full h-11 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm rounded-full transition-colors"
                >
                  {sendingOtp ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending OTP...</>
                  ) : verifyingOtp ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Verifying...</>
                  ) : otpSent ? (
                    'Verify & Sign In'
                  ) : (
                    'Send OTP'
                  )}
                </Button>
              </form>

              <p className="text-[10px] text-center text-gray-400 mt-5">
                Powered by VehicleServicing
              </p>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Hero content ── */}
      <div className="relative z-10 flex flex-col justify-center min-h-[calc(100vh-88px)] px-8 md:px-14 pb-20">
        <div className="max-w-xl">
          <p className="text-white/50 text-sm font-medium uppercase tracking-[0.2em] mb-6">
            Client Portal
          </p>
          <h1 className="text-6xl md:text-7xl font-bold text-white leading-[1.05] mb-6">
            Welcome to<br />Fleet<br />Management.
          </h1>
          <p className="text-white/60 text-base leading-relaxed max-w-sm mb-10">
            Manage your entire fleet — vehicles, service history, billing, and reports — all in one unified platform.
          </p>
          <button
            onClick={() => setFormOpen(true)}
            className="px-7 py-3.5 rounded-full bg-white text-gray-900 text-sm font-bold hover:bg-gray-100 transition-colors shadow-md"
          >
            Get Started
          </button>
        </div>
      </div>
    </div>
  );
}
