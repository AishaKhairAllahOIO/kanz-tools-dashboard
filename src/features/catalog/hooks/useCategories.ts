import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/features/catalog/api/catalogApi'
import type { CategoryInput } from '@/features/catalog/types'

export const categoryKeys = {
  all: ['catalog', 'categories'] as const,
  detail: (categoryId: string) =>
    [...categoryKeys.all, categoryId] as const,
}

export function useCategories() {
  return useQuery({
    queryKey: categoryKeys.all,
    queryFn: catalogApi.listCategories,
  })
}

export function useCreateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CategoryInput) =>
      catalogApi.createCategory(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      categoryId,
      input,
    }: {
      categoryId: string
      input: CategoryInput
    }) => catalogApi.updateCategory(categoryId, input),
    onSuccess: (_category, variables) => {
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all })
      void queryClient.invalidateQueries({
        queryKey: categoryKeys.detail(variables.categoryId),
      })
    },
  })
}
