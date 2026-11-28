import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { PageMeta, SuccessEnvelope } from '@/shared/types/api'
import type {
  Payout,
  PayoutAdminStatus,
} from '@/features/finance/types'

export const financeApi = {
  async listPayouts(
    page = 1,
    perPage = 20,
  ): Promise<{ data: Payout[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<Payout[]>>(
      '/admin/finance/payouts',
      { params: { page, perPage } },
    )
    return { data: response.data.data, meta: response.data.meta }
  },

  async updatePayoutStatus(
    payoutId: string,
    status: PayoutAdminStatus,
  ): Promise<Payout> {
    const response = await apiClient.patch<SuccessEnvelope<Payout>>(
      `/admin/finance/payouts/${payoutId}/status`,
      { status },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },
}
