import { ApiError } from '@/shared/api/client'
import type {
  CuratedPackage,
  PackageInput,
} from '@/features/catalog/types'
import type { PageMeta } from '@/shared/types/api'

const initialPackages: CuratedPackage[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    name: 'باقة الورشة الأساسية',
    description: 'مجموعة أدوات مناسبة لأعمال الورشة اليومية.',
    packageType: 'CURATED',
    supportsTechnician: true,
    technicianFee: '25000.00',
    items: [
      {
        id: '21000000-0000-4000-8000-000000000001',
        variantId: '30000000-0000-4000-8000-000000000001',
        quantity: 1,
        minimumCondition: 'GOOD',
        specifications: { power: '18V' },
      },
      {
        id: '21000000-0000-4000-8000-000000000002',
        variantId: '30000000-0000-4000-8000-000000000002',
        quantity: 1,
        minimumCondition: 'FAIR',
      },
    ],
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    name: 'باقة العناية بالحديقة',
    description: 'أدوات لتنسيق المساحات الخضراء والعناية بها.',
    packageType: 'CURATED',
    supportsTechnician: false,
    technicianFee: '0.00',
    items: [
      {
        id: '21000000-0000-4000-8000-000000000003',
        variantId: '30000000-0000-4000-8000-000000000003',
        quantity: 2,
      },
    ],
  },
]

let packages: CuratedPackage[] = initialPackages.map((item) => ({
  ...item,
  items: item.items.map((packageItem) => ({
    ...packageItem,
    specifications: packageItem.specifications
      ? { ...packageItem.specifications }
      : undefined,
  })),
}))

function clonePackage(item: CuratedPackage): CuratedPackage {
  return {
    ...item,
    items: item.items.map((packageItem) => ({
      ...packageItem,
      specifications: packageItem.specifications
        ? { ...packageItem.specifications }
        : undefined,
    })),
  }
}

export const mockPackagesApi = {
  async list(
    page = 1,
    perPage = 20,
  ): Promise<{ data: CuratedPackage[]; meta: PageMeta }> {
    const total = packages.length
    const lastPage = Math.max(1, Math.ceil(total / perPage))
    const start = (page - 1) * perPage

    return {
      data: packages.slice(start, start + perPage).map(clonePackage),
      meta: { page, perPage, total, lastPage },
    }
  },

  async create(input: PackageInput): Promise<CuratedPackage> {
    const item: CuratedPackage = {
      id: crypto.randomUUID(),
      name: input.name,
      description: input.description ?? '',
      packageType: 'CURATED',
      supportsTechnician: input.supportsTechnician ?? false,
      technicianFee: input.technicianFee ?? '0.00',
      items: input.items.map((packageItem) => ({
        id: crypto.randomUUID(),
        ...packageItem,
      })),
    }

    packages = [...packages, item]
    return clonePackage(item)
  },

  async get(packageId: string): Promise<CuratedPackage> {
    const item = packages.find((packageItem) => packageItem.id === packageId)

    if (!item) {
      throw new ApiError('الباقة غير موجودة.', { status: 404 })
    }

    return clonePackage(item)
  },

  async update(
    packageId: string,
    input: PackageInput,
  ): Promise<CuratedPackage> {
    const existingPackage = packages.find((item) => item.id === packageId)

    if (!existingPackage) {
      throw new ApiError('الباقة غير موجودة.', { status: 404 })
    }

    const updatedPackage: CuratedPackage = {
      ...existingPackage,
      name: input.name,
      description: input.description ?? '',
      supportsTechnician: input.supportsTechnician ?? false,
      technicianFee: input.technicianFee ?? '0.00',
      items: input.items.map((packageItem, index) => ({
        id: existingPackage.items[index]?.id ?? crypto.randomUUID(),
        ...packageItem,
      })),
    }

    packages = packages.map((item) =>
      item.id === packageId ? updatedPackage : item,
    )

    return clonePackage(updatedPackage)
  },

  async delete(packageId: string): Promise<void> {
    if (!packages.some((item) => item.id === packageId)) {
      throw new ApiError('الباقة غير موجودة.', { status: 404 })
    }

    packages = packages.filter((item) => item.id !== packageId)
  },
}
