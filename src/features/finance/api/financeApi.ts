import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { SuccessEnvelope } from '@/shared/types/api'
import type {
  Payout,
  PayoutConfirmationInput,
  PayoutConfirmationResult,
  PayoutListResponse,
} from '@/features/finance/types'

export const financeApi = {
  async listPayouts(
    cursor: string | null = null,
    pageSize = 25,
  ): Promise<PayoutListResponse> {
    const response = await apiClient.get<PayoutListResponse>(
      '/admin/payouts',
      { params: { cursor: cursor ?? undefined, pageSize } },
    )
    return response.data
  },

  async approvePayout(
    payoutId: string,
  ): Promise<Payout> {
    const response = await apiClient.patch<SuccessEnvelope<Payout>>(
      `/admin/payouts/${payoutId}/approve`,
    )
    return unwrapSuccess(response)
  },

  async confirmPayout(
    payoutId: string,
    input: PayoutConfirmationInput,
    idempotencyKey: string,
  ): Promise<PayoutConfirmationResult> {
    const response = await apiClient.post<
      SuccessEnvelope<PayoutConfirmationResult>
    >(
      `/admin/payouts/${payoutId}/confirm`,
      input,
      {
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
      },
    )
    return unwrapSuccess(response)
  },
}
