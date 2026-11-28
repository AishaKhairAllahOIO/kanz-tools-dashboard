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

export interface ErrorDetail {
  field: string
  message: string
}

export interface ErrorEnvelope {
  error: {
    code: string
    message: string
    details?: ErrorDetail[]
    context?: Record<string, unknown>
    requestId?: string
  }
}
