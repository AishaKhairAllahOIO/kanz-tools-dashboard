import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/features/catalog/api/catalogApi'
import type {
  CategoryRequestDecision,
  CategoryRequestStatus,
} from '@/features/catalog/types'

export const categoryRequestKeys = {
  all: ['catalog', 'categoryRequests'] as const,
  list: (
    status?: CategoryRequestStatus,
    page = 1,
    perPage = 20,
  ) =>
    [
      ...categoryRequestKeys.all,
      { status, page, perPage },
    ] as const,
}

export function useCategoryRequests(
  status?: CategoryRequestStatus,
  page = 1,
  perPage = 20,
) {
  return useQuery({
    queryKey: categoryRequestKeys.list(status, page, perPage),
    queryFn: () =>
      catalogApi.listCategoryRequests(status, page, perPage),
  })
}

export function useDecideCategoryRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      requestId,
      input,
    }: {
      requestId: string
      input: CategoryRequestDecision
    }) => catalogApi.decideCategoryRequest(requestId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: categoryRequestKeys.all,
      })
    },
  })
}
