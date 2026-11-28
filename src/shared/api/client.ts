import axios, {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import type { ErrorEnvelope, SuccessEnvelope } from '@/shared/types/api'

const AUTH_TOKEN_STORAGE_KEY = 'kanz_token'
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

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  } else {
    config.headers.delete('Authorization')
  }

  return config
})

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ErrorEnvelope>) => {
    const status = error.response?.status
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

    if (status === 401) {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
      window.dispatchEvent(new CustomEvent('kanz:unauthorized'))
    }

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
