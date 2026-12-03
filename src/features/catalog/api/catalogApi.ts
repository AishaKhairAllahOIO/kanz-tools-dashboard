import { ApiError, apiClient, unwrapSuccess } from '@/shared/api/client'
import type {
  CuratedPackage,
  PackageInput,
} from '@/features/catalog/types'
import type { SuccessEnvelope } from '@/shared/types/api'

export const catalogApi = {
  async listPackages(): Promise<CuratedPackage[]> {
    const response = await apiClient.get<
      SuccessEnvelope<CuratedPackage[] | { items: CuratedPackage[] }>
    >('/admin/packages')
    const packages = response.data.data

    if (Array.isArray(packages)) return packages
    if (Array.isArray(packages.items)) return packages.items

    throw new ApiError(
      'The curated package response must contain a packages array.',
      { status: response.status },
    )
  },

  async createPackage(input: PackageInput): Promise<CuratedPackage> {
    const response = await apiClient.post<SuccessEnvelope<CuratedPackage>>(
      '/admin/packages',
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async getPackage(packageId: string): Promise<CuratedPackage> {
    const response = await apiClient.get<SuccessEnvelope<CuratedPackage>>(
      `/admin/packages/${packageId}`,
    )
    return unwrapSuccess(response)
  },

  async updatePackage(
    packageId: string,
    input: PackageInput,
  ): Promise<CuratedPackage> {
    const response = await apiClient.patch<SuccessEnvelope<CuratedPackage>>(
      `/admin/packages/${packageId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },
}
