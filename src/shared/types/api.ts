export interface PageMeta {
  page: number
  perPage: number
  total: number
  lastPage: number
}

export interface SuccessEnvelope<T> {
  data: T
  meta?: PageMeta
}

export interface ErrorFieldDetail {
  field: string
  message: string
}

export type ErrorDetail = ErrorFieldDetail | string

export interface ErrorEnvelope {
  error: {
    code: string
    message: string
    details?: ErrorDetail[]
    context?: Record<string, unknown>
    requestId?: string
  }
}

export interface AuthUser {
  id: string
  fullName: string
  phone: string
  status: 'ACTIVE' | 'SUSPENDED'
  phoneVerifiedAt?: string
}

export interface AuthSession {
  user: AuthUser
  accessToken: string
  refreshToken: string
  tokenType: string
  expiresIn?: number
}

export interface LoginRequest {
  phone: string
  password: string
}

export interface UpdateAccountRequest {
  fullName?: string | null
}

export interface ForgotPasswordRequest {
  phone: string
}

export interface ResendOtpRequest {
  phone: string
  purpose: 'REGISTER' | 'PASSWORD_RESET'
}

export interface VerifyOtpRequest {
  phone: string
  otp: string
}

export interface ResetPasswordRequest {
  resetToken: string
  password: string
  passwordConfirmation: string
}

export interface OtpSentResponse {
  message: string
  expiresIn: number
  resendAvailableIn: number
  phone?: string
}

export interface PasswordResetTokenResponse {
  resetToken: string
  expiresIn: number
}
