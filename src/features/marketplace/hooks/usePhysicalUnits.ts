import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { marketplaceApi } from '@/features/marketplace/api/marketplaceApi'
import type { UnitReviewDecision } from '@/features/marketplace/types'

export const physicalUnitKeys = {
  all: ['marketplace', 'physicalUnits'] as const,
  list: (cursor: string | null = null, pageSize = 25) =>
    [...physicalUnitKeys.all, { cursor, pageSize }] as const,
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
