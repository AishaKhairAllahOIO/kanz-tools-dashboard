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
import { mockCategoriesApi } from '@/features/catalog/api/mockCategories'
import { mockProductsApi } from '@/features/catalog/api/mockProducts'
import { mockPackagesApi } from '@/features/catalog/api/mockPackages'

export const catalogApi = {
  async listCategories(): Promise<Category[]> {
    return mockCategoriesApi.list()
  },

  async createCategory(input: CategoryInput): Promise<Category> {
    return mockCategoriesApi.create(input)
  },

  async updateCategory(
    categoryId: string,
    input: CategoryInput,
  ): Promise<Category> {
    return mockCategoriesApi.update(categoryId, input)
  },

  async listProducts(
    page = 1,
    perPage = 20,
  ): Promise<{ data: Product[]; meta?: PageMeta }> {
    return mockProductsApi.list(page, perPage)
  },

  async createProduct(input: ProductInput): Promise<ProductDetails> {
    return mockProductsApi.create(input)
  },

  async updateProduct(
    productId: string,
    input: ProductInput,
  ): Promise<ProductDetails> {
    return mockProductsApi.update(productId, input)
  },

  async deleteProduct(productId: string): Promise<void> {
    return mockProductsApi.delete(productId)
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
    // TODO: Re-enable GET /admin/packages when the backend endpoint is available.
    // const response = await apiClient.get<SuccessEnvelope<CuratedPackage[]>>(
    //   '/admin/packages',
    //   { params: { page, perPage } },
    // )
    // return {
    //   data: response.data.data,
    //   meta: response.data.meta as PageMeta | undefined,
    // }
    return mockPackagesApi.list(page, perPage)
  },

  async createPackage(input: PackageInput): Promise<CuratedPackage> {
    // TODO: Re-enable POST /admin/packages when the backend endpoint is available.
    // const response = await apiClient.post<SuccessEnvelope<CuratedPackage>>(
    //   '/admin/packages',
    //   input,
    //   { headers: { 'Content-Type': 'application/json' } },
    // )
    // return unwrapSuccess(response)
    return mockPackagesApi.create(input)
  },

  async getPackage(packageId: string): Promise<CuratedPackage> {
    // TODO: Re-enable GET /admin/packages/{packageId} when implemented.
    // const response = await apiClient.get<SuccessEnvelope<CuratedPackage>>(
    //   `/admin/packages/${packageId}`,
    // )
    // return unwrapSuccess(response)
    return mockPackagesApi.get(packageId)
  },

  async updatePackage(
    packageId: string,
    input: PackageInput,
  ): Promise<CuratedPackage> {
    // TODO: Re-enable PATCH /admin/packages/{packageId} when implemented.
    // const response = await apiClient.patch<SuccessEnvelope<CuratedPackage>>(
    //   `/admin/packages/${packageId}`,
    //   input,
    //   { headers: { 'Content-Type': 'application/json' } },
    // )
    // return unwrapSuccess(response)
    return mockPackagesApi.update(packageId, input)
  },

  async deletePackage(packageId: string): Promise<void> {
    return mockPackagesApi.delete(packageId)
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
