import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { financeApi } from '@/features/finance/api/financeApi'
import type { PayoutAdminStatus } from '@/features/finance/types'

export const payoutKeys = {
  all: ['finance', 'payouts'] as const,
  list: (page = 1, perPage = 20) =>
    [...payoutKeys.all, { page, perPage }] as const,
}

export function usePayouts(page = 1, perPage = 20) {
  return useQuery({
    queryKey: payoutKeys.list(page, perPage),
    queryFn: () => financeApi.listPayouts(page, perPage),
  })
}

export function useUpdatePayoutStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      payoutId,
      status,
    }: {
      payoutId: string
      status: PayoutAdminStatus
    }) => financeApi.updatePayoutStatus(payoutId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payoutKeys.all,
      })
    },
  })
}
