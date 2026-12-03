import { apiClient } from '@/shared/api/client'
import type {
  AuthSession,
  AuthUser,
  ForgotPasswordRequest,
  LoginRequest,
  OtpSentResponse,
  PasswordResetTokenResponse,
  ResendOtpRequest,
  ResetPasswordRequest,
  SuccessEnvelope,
  UpdateAccountRequest,
  VerifyOtpRequest,
} from '@/shared/types/api'

export async function login(credentials: LoginRequest): Promise<AuthSession> {
  const { data } = await apiClient.post<SuccessEnvelope<AuthSession>>(
    '/auth/login',
    credentials,
  )
  return data.data
}

export async function fetchCurrentAccount(): Promise<AuthUser> {
  const { data } =
    await apiClient.get<SuccessEnvelope<AuthUser>>('/account/me')
  return data.data
}

export async function updateCurrentAccount(
  body: UpdateAccountRequest,
): Promise<AuthUser> {
  const { data } = await apiClient.patch<SuccessEnvelope<AuthUser>>(
    '/account/me',
    body,
  )
  return data.data
}

export async function logout(refreshToken: string | null): Promise<void> {
  await apiClient.post('/auth/logout', refreshToken ? { refreshToken } : {})
}

export async function requestPasswordResetOtp(
  body: ForgotPasswordRequest,
): Promise<OtpSentResponse> {
  const { data } = await apiClient.post<SuccessEnvelope<OtpSentResponse>>(
    '/auth/forgot-password',
    body,
  )
  return data.data
}

export async function resendOtp(body: ResendOtpRequest): Promise<OtpSentResponse> {
  const { data } = await apiClient.post<SuccessEnvelope<OtpSentResponse>>(
    '/auth/resend-otp',
    body,
  )
  return data.data
}

export async function verifyPasswordResetOtp(
  body: VerifyOtpRequest,
): Promise<PasswordResetTokenResponse> {
  const { data } =
    await apiClient.post<SuccessEnvelope<PasswordResetTokenResponse>>(
      '/auth/forgot-password/verify-otp',
      body,
    )
  return data.data
}

export async function resetPassword(
  body: ResetPasswordRequest,
): Promise<void> {
  await apiClient.post('/auth/reset-password', body)
}

export async function verifyInvitedAdminPhone(
  body: VerifyOtpRequest,
): Promise<AuthSession> {
  const { data } = await apiClient.post<SuccessEnvelope<AuthSession>>(
    '/auth/verify-otp',
    body,
  )
  return data.data
}
