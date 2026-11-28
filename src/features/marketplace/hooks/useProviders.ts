import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { marketplaceApi } from '@/features/marketplace/api/marketplaceApi'
import type { AdminUserUpdate } from '@/features/marketplace/types'

export const providerKeys = {
  all: ['marketplace', 'users'] as const,
  list: (search: string, page: number, perPage: number) =>
    [...providerKeys.all, { search, page, perPage }] as const,
}

export function usePlatformUsers(
  search = '',
  page = 1,
  perPage = 20,
) {
  return useQuery({
    queryKey: providerKeys.list(search, page, perPage),
    queryFn: () =>
      marketplaceApi.listUsers(search || undefined, page, perPage),
  })
}

export function useUpdatePlatformUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      userId,
      input,
    }: {
      userId: string
      input: AdminUserUpdate
    }) => marketplaceApi.updateUser(userId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: providerKeys.all,
      })
    },
  })
}
