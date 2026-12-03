export type PayoutStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'

export type PayoutMethod = 'CASH' | 'BANK_TRANSFER' | 'ONLINE_MOCK'

export interface Payout {
  id: string
  ownerUserId: string
  orderId: string
  amount: string
  currency: string
  payoutMethod: PayoutMethod
  status: PayoutStatus
  paymentReference: string | null
  approvedBy: string | null
  approvedAt: string | null
  createdAt: string
  paidAt: string | null
  updatedAt: string
}

export interface PayoutCursorMeta {
  nextCursor: string | null
  hasMore: boolean
}

export interface PayoutListResponse {
  data: Payout[]
  meta?: PayoutCursorMeta
}

export type PayoutConfirmationMethod = 'CASH' | 'ONLINE_MOCK'

export interface PayoutConfirmationInput {
  method: PayoutConfirmationMethod
}

export interface PayoutConfirmationResult {
  payoutId: string
  status: 'PAID'
  method: PayoutConfirmationMethod
  amount: string
  currency: string
  paymentReference: string | null
  paidAt: string | null
}
