import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { marketplaceApi } from '@/features/marketplace/api/marketplaceApi'
import type {
  CreateCompanyUnitInput,
  UnitReviewDecision,
} from '@/features/marketplace/types'

export const physicalUnitKeys = {
  all: ['marketplace', 'physicalUnits'] as const,
  list: (cursor: string | null = null, pageSize = 25) =>
    [...physicalUnitKeys.all, { cursor, pageSize }] as const,
  available: (cursor: string | null = null) =>
    [...physicalUnitKeys.all, 'available', { cursor }] as const,
  allAvailable: () => [...physicalUnitKeys.all, 'available'] as const,
  packageUnits: () => [...physicalUnitKeys.all, 'package-units'] as const,
}

export function useAvailableCompanyUnits(cursor: string | null = null) {
  return useQuery({
    queryKey: physicalUnitKeys.available(cursor),
    queryFn: () => marketplaceApi.listAvailableUnits(cursor),
    select: (page) => ({
      ...page,
      items: page.items.filter((unit) => unit.ownershipType === 'COMPANY_OWNED'),
    }),
  })
}

export function useAvailablePackageUnits(enabled: boolean) {
  return useQuery({
    queryKey: physicalUnitKeys.packageUnits(),
    queryFn: marketplaceApi.listAvailablePackageUnits,
    enabled,
  })
}

export function useCreateCompanyUnit() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      input,
      files,
    }: {
      input: CreateCompanyUnitInput
      files: File[]
    }) => {
      const uploadedMedia = []
      for (const file of files) {
        uploadedMedia.push(await marketplaceApi.uploadUnitMedia(file))
      }

      return marketplaceApi.createCompanyUnit({
        ...input,
        mediaIds: uploadedMedia.map((media) => media.id),
      })
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: physicalUnitKeys.allAvailable(),
      })
    },
  })
}

export function usePhysicalUnits(
  cursor: string | null = null,
  pageSize = 25,
) {
  return useQuery({
    queryKey: physicalUnitKeys.list(cursor, pageSize),
    queryFn: () => marketplaceApi.listUnits(cursor, pageSize),
  })
}

export function useDecidePhysicalUnit() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      unitId,
      input,
    }: {
      unitId: string
      input: UnitReviewDecision
    }) => marketplaceApi.decideUnit(unitId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: physicalUnitKeys.all,
      })
    },
  })
}
