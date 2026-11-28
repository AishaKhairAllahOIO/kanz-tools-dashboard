import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { marketplaceApi } from '@/features/marketplace/api/marketplaceApi'
import type {
  ApprovalStatus,
  UnitReviewDecision,
} from '@/features/marketplace/types'

export const physicalUnitKeys = {
  all: ['marketplace', 'physicalUnits'] as const,
  list: (
    approvalStatus?: ApprovalStatus,
    providerId?: string,
    page = 1,
    perPage = 20,
  ) =>
    [
      ...physicalUnitKeys.all,
      { approvalStatus, providerId, page, perPage },
    ] as const,
}

export function usePhysicalUnits(
  approvalStatus?: ApprovalStatus,
  providerId?: string,
  page = 1,
  perPage = 20,
) {
  return useQuery({
    queryKey: physicalUnitKeys.list(
      approvalStatus,
      providerId,
      page,
      perPage,
    ),
    queryFn: () =>
      marketplaceApi.listUnits(
        approvalStatus,
        providerId,
        page,
        perPage,
      ),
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
