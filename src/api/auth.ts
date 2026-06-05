import { useMutation } from '@tanstack/react-query';
import { apiClient } from './apiClient';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp_code: string;
}

export interface AuthSuccess {
  access_token?: string;
  refresh_token?: string;
  role?: string;
}

interface ApiEnvelope {
  data?: AuthSuccess | null;
  message?: string;
}

export const loginWithPassword = async (endpoint: string, payload: LoginRequest) => {
  const { data } = await apiClient.post<ApiEnvelope>(endpoint, payload);
  return data;
};

export const verifyLoginOtp = async (payload: VerifyOtpRequest) => {
  const { data } = await apiClient.post<ApiEnvelope>('/auth/otp/verify', payload);
  return data;
};

export const useLoginMutation = (endpoint: string) =>
  useMutation({
    mutationFn: (payload: LoginRequest) => loginWithPassword(endpoint, payload),
  });

export const useVerifyOtpMutation = () =>
  useMutation({
    mutationFn: (payload: VerifyOtpRequest) => verifyLoginOtp(payload),
  });
