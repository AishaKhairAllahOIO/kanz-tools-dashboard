import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/features/catalog/api/catalogApi'
import type { PackageInput } from '@/features/catalog/types'

export const catalogResourceKeys = {
  packages: ['catalog', 'packages'] as const,
  package: (packageId: string) =>
    ['catalog', 'packages', packageId] as const,
}

export function usePackages() {
  return useQuery({
    queryKey: catalogResourceKeys.packages,
    queryFn: () => catalogApi.listPackages(),
  })
}

export function usePackage(packageId: string) {
  return useQuery({
    queryKey: catalogResourceKeys.package(packageId),
    queryFn: () => catalogApi.getPackage(packageId),
    enabled: Boolean(packageId),
  })
}

export function useCreatePackage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: PackageInput) => catalogApi.createPackage(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'packages'] })
    },
  })
}

export function useUpdatePackage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      packageId,
      input,
    }: {
      packageId: string
      input: PackageInput
    }) => catalogApi.updatePackage(packageId, input),
    onSuccess: (_package, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'packages'] })
      void queryClient.invalidateQueries({
        queryKey: catalogResourceKeys.package(variables.packageId),
      })
    },
  })
}
