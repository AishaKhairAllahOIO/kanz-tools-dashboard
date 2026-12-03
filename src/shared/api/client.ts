import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import {
  clearStoredAuthSession,
  getStoredRefreshToken,
  saveAuthSession,
} from '@/shared/auth/sessionStorage'
import type {
  AuthSession,
  ErrorEnvelope,
  SuccessEnvelope,
} from '@/shared/types/api'

const configuredTimeout = Number(import.meta.env.VITE_API_TIMEOUT)
const requestTimeout =
  Number.isFinite(configuredTimeout) && configuredTimeout > 0
    ? configuredTimeout
    : 30000

export class ApiError extends Error {
  readonly status?: number
  readonly code?: string
  readonly details: ErrorEnvelope['error']['details']
  readonly context?: Record<string, unknown>
  readonly requestId?: string

  constructor(
    message: string,
    options: {
      status?: number
      code?: string
      details?: ErrorEnvelope['error']['details']
      context?: Record<string, unknown>
      requestId?: string
    } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status
    this.code = options.code
    this.details = options.details
    this.context = options.context
    this.requestId = options.requestId
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: requestTimeout,
  headers: {
    Accept: 'application/json',
  },
})

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _authRetry?: boolean
  }
}

let refreshRequest: Promise<AuthSession> | null = null

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (!import.meta.env.VITE_API_URL) {
    return Promise.reject(
      new ApiError('VITE_API_URL must be configured before making API requests'),
    )
  }

  const token = localStorage.getItem('kanz_token')

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  } else {
    config.headers.delete('Authorization')
  }

  return config
})

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError<ErrorEnvelope>) => {
    const status = error.response?.status
    const request = error.config
    const requestPath = request?.url ?? ''
    const isAuthRequest =
      /\/auth\/(?:login|refresh-token|logout|forgot-password(?:\/verify-otp)?|resend-otp|reset-password|verify-otp)\/?$/.test(
        requestPath,
      )

    if (status === 401 && request && !isAuthRequest && !request._authRetry) {
      const latestAccessToken = localStorage.getItem('kanz_token')
      if (
        latestAccessToken &&
        request.headers.get('Authorization') !== `Bearer ${latestAccessToken}`
      ) {
        request._authRetry = true
        request.headers.set('Authorization', `Bearer ${latestAccessToken}`)
        return apiClient(request)
      }

      const refreshToken = getStoredRefreshToken()

      if (refreshToken) {
        request._authRetry = true

        try {
          refreshRequest ??= apiClient
            .post<SuccessEnvelope<AuthSession>>('/auth/refresh-token', { refreshToken })
            .then(({ data }) => data.data)
            .finally(() => {
              refreshRequest = null
            })

          const session = await refreshRequest
          saveAuthSession(session)
          request.headers.set('Authorization', `Bearer ${session.accessToken}`)
          return apiClient(request)
        } catch (refreshError) {
          if (refreshError instanceof ApiError && refreshError.status === 401) {
            clearStoredAuthSession()
            window.dispatchEvent(new CustomEvent('kanz:unauthorized'))
          }
        }
      } else if (localStorage.getItem('kanz_token')) {
        clearStoredAuthSession()
        window.dispatchEvent(new CustomEvent('kanz:unauthorized'))
      }
    }

    const envelope = error.response?.data
    const apiError = new ApiError(
      envelope?.error.message ?? error.message ?? 'An unexpected API error occurred',
      {
        status,
        code: envelope?.error.code,
        details: envelope?.error.details,
        context: envelope?.error.context,
        requestId: envelope?.error.requestId,
      },
    )

    return Promise.reject(apiError)
  },
)

export function unwrapSuccess<T>(
  response: AxiosResponse<SuccessEnvelope<T>>,
): T {
  return response.data.data
}

export function unwrapSuccessWithMeta<T>(
  response: AxiosResponse<SuccessEnvelope<T>>,
): { data: T; meta: SuccessEnvelope<T>['meta'] } {
  return {
    data: response.data.data,
    meta: response.data.meta,
  }
}
