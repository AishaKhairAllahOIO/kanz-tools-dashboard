import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/features/catalog/api/catalogApi'
import type {
  PackageInput,
  ProductInput,
  VariantInput,
} from '@/features/catalog/types'

export const catalogResourceKeys = {
  products: (page: number, perPage: number) =>
    ['catalog', 'products', { page, perPage }] as const,
  packages: (page: number, perPage: number) =>
    ['catalog', 'packages', { page, perPage }] as const,
  package: (packageId: string) =>
    ['catalog', 'packages', packageId] as const,
}

export function useProducts(page = 1, perPage = 20) {
  return useQuery({
    queryKey: catalogResourceKeys.products(page, perPage),
    queryFn: () => catalogApi.listProducts(page, perPage),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProductInput) => catalogApi.createProduct(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] })
    },
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      productId,
      input,
    }: {
      productId: string
      input: ProductInput
    }) => catalogApi.updateProduct(productId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (productId: string) => catalogApi.deleteProduct(productId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] })
    },
  })
}

export function useCreateVariant() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      productId,
      input,
    }: {
      productId: string
      input: VariantInput
    }) => catalogApi.createVariant(productId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'products'] })
    },
  })
}

export function useUpdateVariant() {
  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string
      input: VariantInput
    }) => catalogApi.updateVariant(variantId, input),
  })
}

export function usePackages(page = 1, perPage = 20) {
  return useQuery({
    queryKey: catalogResourceKeys.packages(page, perPage),
    queryFn: () => catalogApi.listPackages(page, perPage),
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

export function useDeletePackage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (packageId: string) => catalogApi.deletePackage(packageId),
    onSuccess: (_result, packageId) => {
      void queryClient.invalidateQueries({ queryKey: ['catalog', 'packages'] })
      queryClient.removeQueries({
        queryKey: catalogResourceKeys.package(packageId),
        exact: true,
      })
    },
  })
}
