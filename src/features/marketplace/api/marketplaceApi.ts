import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { SuccessEnvelope } from '@/shared/types/api'
import type {
  ProviderUnit,
  UnitReviewDecision,
  UnitReviewListResponse,
} from '@/features/marketplace/types'

export const marketplaceApi = {
  async listUnits(
    cursor: string | null = null,
    pageSize = 25,
  ): Promise<UnitReviewListResponse> {
    const response = await apiClient.get<UnitReviewListResponse>(
      '/admin/units/pending',
      { params: { cursor: cursor ?? undefined, pageSize } },
    )
    return response.data
  },

  async decideUnit(
    unitId: string,
    input: UnitReviewDecision,
  ): Promise<ProviderUnit> {
    const response = await apiClient.patch<SuccessEnvelope<ProviderUnit>>(
      `/admin/units/${unitId}/review`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },
}
