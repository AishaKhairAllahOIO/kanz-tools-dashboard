export type PayoutStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'

export type PayoutMethod = 'CASH' | 'BANK_TRANSFER'

export interface Payout {
  id: string
  providerId: string
  amount: string
  status: PayoutStatus
  createdAt: string
  paidAt: string | null
  method: PayoutMethod | null
  approvedByAdminId: string | null
  paidByEmployeeId: string | null
  transferReference: string | null
  providerReceivedAt: string | null
}

export type PayoutAdminStatus = 'APPROVED' | 'FAILED'
