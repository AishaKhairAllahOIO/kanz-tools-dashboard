import { ApiError, apiClient, unwrapSuccess } from '@/shared/api/client'
import type { SuccessEnvelope } from '@/shared/types/api'
import type {
  CompanyUnit,
  CompanyUnitPage,
  CreateCompanyUnitInput,
  ProviderUnit,
  UploadedUnitMedia,
  UnitReviewDecision,
  UnitReviewListResponse,
} from '@/features/marketplace/types'

const defaultCompanyVariantId = 'd3100000-0000-4000-8000-000000000022'

export const marketplaceApi = {
  async listAvailableUnits(
    cursor: string | null = null,
  ): Promise<CompanyUnitPage> {
    const response = await apiClient.get<SuccessEnvelope<CompanyUnitPage>>(
      '/units',
      { params: { cursor: cursor ?? undefined } },
    )
    const page = unwrapSuccess(response)
    if (
      !Array.isArray(page.items) ||
      (page.nextCursor !== null && typeof page.nextCursor !== 'string')
    ) {
      throw new ApiError(
        'The available unit response must contain an items array and a nextCursor.',
        { status: response.status },
      )
    }

    return page
  },

  async listAvailablePackageUnits(): Promise<CompanyUnit[]> {
    const units = new Map<string, CompanyUnit>()
    const seenCursors = new Set<string>()
    let cursor: string | null = null

    do {
      const page = await marketplaceApi.listAvailableUnits(cursor)
      for (const unit of page.items) {
        if (!unit.variant?.isActive) continue
        units.set(unit.id, unit)
      }

      const nextCursor = page.nextCursor
      if (nextCursor !== null && seenCursors.has(nextCursor)) {
        throw new ApiError('The available unit cursor repeated unexpectedly.')
      }
      if (nextCursor !== null) seenCursors.add(nextCursor)
      cursor = nextCursor
    } while (cursor !== null)

    return [...units.values()]
  },

  async uploadUnitMedia(file: File): Promise<UploadedUnitMedia> {
    const formData = new FormData()
    formData.append('file', file)

    const response = await apiClient.post<SuccessEnvelope<UploadedUnitMedia>>(
      '/media',
      formData,
    )
    return unwrapSuccess(response)
  },

  async createCompanyUnit(
    input: CreateCompanyUnitInput,
  ): Promise<CompanyUnit> {
    const response = await apiClient.post<SuccessEnvelope<CompanyUnit>>(
      '/admin/units/company',
      { ...input, variantId: defaultCompanyVariantId },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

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
