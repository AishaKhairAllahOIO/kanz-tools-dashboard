import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { PageMeta, SuccessEnvelope } from '@/shared/types/api'
import type {
  ApprovalStatus,
  ProviderUnit,
  UnitReviewDecision,
  AdminUserUpdate,
  PlatformUser,
} from '@/features/marketplace/types'

export const marketplaceApi = {
  async listUnits(
    approvalStatus?: ApprovalStatus,
    providerId?: string,
    page = 1,
    perPage = 20,
  ): Promise<{ data: ProviderUnit[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<ProviderUnit[]>>(
      '/admin/units',
      {
        params: {
          approvalStatus,
          providerId,
          page,
          perPage,
        },
      },
    )
    return {
      data: response.data.data,
      meta: response.data.meta,
    }
  },

  async decideUnit(
    unitId: string,
    input: UnitReviewDecision,
  ): Promise<ProviderUnit> {
    const response = await apiClient.post<SuccessEnvelope<ProviderUnit>>(
      `/admin/units/${unitId}/decision`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async listUsers(
    search?: string,
    page = 1,
    perPage = 20,
  ): Promise<{ data: PlatformUser[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<PlatformUser[]>>(
      '/admin/users',
      { params: { search, page, perPage } },
    )
    return {
      data: response.data.data,
      meta: response.data.meta,
    }
  },

  async updateUser(
    userId: string,
    input: AdminUserUpdate,
  ): Promise<PlatformUser> {
    const response = await apiClient.patch<SuccessEnvelope<PlatformUser>>(
      `/admin/users/${userId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },
}
