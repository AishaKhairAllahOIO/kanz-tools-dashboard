import type {
  PageMeta,
} from '@/shared/types/api'
import type {
  Category,
  Product,
  ProductDetails,
  ProductInput,
} from '@/features/catalog/types'
import { ApiError } from '@/shared/api/client'

const categoryIds = {
  powerTools: '00000000-0000-4000-8000-000000000001',
  construction: '00000000-0000-4000-8000-000000000002',
  garden: '00000000-0000-4000-8000-000000000003',
} satisfies Record<string, Category['id']>

const initialProducts: Product[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    categoryId: categoryIds.powerTools,
    name: 'مثقاب كهربائي',
    description: 'مثقاب لاسلكي للاستخدامات اليومية',
    safetyInformation: 'استخدم نظارات واقية أثناء التشغيل',
    media: [],
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    categoryId: categoryIds.construction,
    name: 'خلاطة إسمنت',
    description: 'خلاطة إسمنت للأعمال الإنشائية',
    safetyInformation: 'تأكد من تثبيت الخلاطة قبل الاستخدام',
    media: [],
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    categoryId: categoryIds.garden,
    name: 'آلة تشذيب الأعشاب',
    description: 'آلة لتشذيب الأعشاب والمساحات الخضراء',
    safetyInformation: null,
    media: [],
  },
]

let products = initialProducts.map((product) => ({ ...product }))

export const mockProductsApi = {
  async list(
    page = 1,
    perPage = 20,
  ): Promise<{ data: Product[]; meta: PageMeta }> {
    const total = products.length
    const lastPage = Math.max(1, Math.ceil(total / perPage))
    const start = (page - 1) * perPage

    return {
      data: products
        .slice(start, start + perPage)
        .map((product) => ({ ...product, media: [...product.media] })),
      meta: { page, perPage, total, lastPage },
    }
  },

  async create(input: ProductInput): Promise<ProductDetails> {
    const product: Product = {
      id: crypto.randomUUID(),
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? null,
      safetyInformation: input.safetyInformation ?? null,
      media: [],
    }

    products = [...products, product]
    return { ...product, variants: [] }
  },

  async update(
    productId: string,
    input: ProductInput,
  ): Promise<ProductDetails> {
    const existingProduct = products.find((product) => product.id === productId)

    if (!existingProduct) {
      throw new ApiError('المنتج غير موجود.', { status: 404 })
    }

    const updatedProduct: Product = {
      ...existingProduct,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description ?? null,
      safetyInformation: input.safetyInformation ?? null,
      media: [...existingProduct.media],
    }

    products = products.map((product) =>
      product.id === productId ? updatedProduct : product,
    )

    return { ...updatedProduct, variants: [] }
  },

  async delete(productId: string): Promise<void> {
    if (!products.some((product) => product.id === productId)) {
      throw new ApiError('المنتج غير موجود.', { status: 404 })
    }

    products = products.filter((product) => product.id !== productId)
  },
}
