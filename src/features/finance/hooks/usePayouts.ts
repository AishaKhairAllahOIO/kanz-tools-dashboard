import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { financeApi } from '@/features/finance/api/financeApi'
import type { PayoutConfirmationInput } from '@/features/finance/types'

export const payoutKeys = {
  all: ['finance', 'payouts'] as const,
  list: (cursor: string | null = null, pageSize = 25) =>
    [...payoutKeys.all, { cursor, pageSize }] as const,
}

export function usePayouts(cursor: string | null = null, pageSize = 25) {
  return useQuery({
    queryKey: payoutKeys.list(cursor, pageSize),
    queryFn: () => financeApi.listPayouts(cursor, pageSize),
  })
}

export function useApprovePayout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payoutId: string) => financeApi.approvePayout(payoutId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payoutKeys.all,
      })
    },
  })
}

export function useConfirmPayout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      payoutId,
      input,
      idempotencyKey,
    }: {
      payoutId: string
      input: PayoutConfirmationInput
      idempotencyKey: string
    }) => financeApi.confirmPayout(payoutId, input, idempotencyKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: payoutKeys.all,
      })
    },
  })
}
