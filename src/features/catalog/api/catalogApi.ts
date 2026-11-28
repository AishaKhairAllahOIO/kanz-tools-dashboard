import type { AxiosResponse } from 'axios'
import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { SuccessEnvelope } from '@/shared/types/api'
import type {
  Category,
  CategoryInput,
  CuratedPackage,
  PackageInput,
  Product,
  ProductDetails,
  ProductInput,
  ProductVariant,
  VariantInput,
  CategoryRequest,
  CategoryRequestDecision,
} from '@/features/catalog/types'
import type { PageMeta } from '@/shared/types/api'

export const catalogApi = {
  async listCategories(): Promise<Category[]> {
    const response = await apiClient.get<SuccessEnvelope<Category[]>>(
      '/admin/categories',
    )
    return unwrapSuccess(response as AxiosResponse<SuccessEnvelope<Category[]>>)
  },

  async createCategory(input: CategoryInput): Promise<Category> {
    const response = await apiClient.post<SuccessEnvelope<Category>>(
      '/admin/categories',
      input,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    )
    return unwrapSuccess(response)
  },

  async updateCategory(
    categoryId: string,
    input: CategoryInput,
  ): Promise<Category> {
    const response = await apiClient.patch<SuccessEnvelope<Category>>(
      `/admin/categories/${categoryId}`,
      input,
      {
        headers: { 'Content-Type': 'application/json' },
      },
    )
    return unwrapSuccess(response)
  },

  async listProducts(
    page = 1,
    perPage = 20,
  ): Promise<{ data: Product[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<Product[]>>(
      '/admin/products',
      { params: { page, perPage } },
    )
    return {
      data: response.data.data,
      meta: response.data.meta as PageMeta | undefined,
    }
  },

  async createProduct(input: ProductInput): Promise<ProductDetails> {
    const response = await apiClient.post<SuccessEnvelope<ProductDetails>>(
      '/admin/products',
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async updateProduct(
    productId: string,
    input: ProductInput,
  ): Promise<ProductDetails> {
    const response = await apiClient.patch<SuccessEnvelope<ProductDetails>>(
      `/admin/products/${productId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async createVariant(
    productId: string,
    input: VariantInput,
  ): Promise<ProductVariant> {
    const response = await apiClient.post<SuccessEnvelope<ProductVariant>>(
      `/admin/products/${productId}/variants`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async updateVariant(
    variantId: string,
    input: VariantInput,
  ): Promise<ProductVariant> {
    const response = await apiClient.patch<SuccessEnvelope<ProductVariant>>(
      `/admin/variants/${variantId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async listPackages(
    page = 1,
    perPage = 20,
  ): Promise<{ data: CuratedPackage[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<CuratedPackage[]>>(
      '/admin/packages',
      { params: { page, perPage } },
    )
    return {
      data: response.data.data,
      meta: response.data.meta as PageMeta | undefined,
    }
  },

  async createPackage(input: PackageInput): Promise<CuratedPackage> {
    const response = await apiClient.post<SuccessEnvelope<CuratedPackage>>(
      '/admin/packages',
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async getPackage(packageId: string): Promise<CuratedPackage> {
    const response = await apiClient.get<SuccessEnvelope<CuratedPackage>>(
      `/admin/packages/${packageId}`,
    )
    return unwrapSuccess(response)
  },

  async updatePackage(
    packageId: string,
    input: PackageInput,
  ): Promise<CuratedPackage> {
    const response = await apiClient.patch<SuccessEnvelope<CuratedPackage>>(
      `/admin/packages/${packageId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async listCategoryRequests(
    status?: 'PENDING' | 'APPROVED' | 'REJECTED',
    page = 1,
    perPage = 20,
  ): Promise<{ data: CategoryRequest[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<CategoryRequest[]>>(
      '/admin/category-requests',
      { params: { status, page, perPage } },
    )
    return {
      data: response.data.data,
      meta: response.data.meta as PageMeta | undefined,
    }
  },

  async decideCategoryRequest(
    requestId: string,
    input: CategoryRequestDecision,
  ): Promise<CategoryRequest> {
    const response = await apiClient.post<SuccessEnvelope<CategoryRequest>>(
      `/admin/category-requests/${requestId}/decision`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },
}
