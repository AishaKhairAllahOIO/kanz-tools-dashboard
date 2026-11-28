export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  isActive: boolean
}

export interface CategoryInput {
  name: string
  slug: string
  description?: string
  isActive?: boolean
}

export interface Media {
  id: string
  url: string
  mediaType: 'IMAGE' | 'VIDEO'
  fileName?: string
}

export interface Product {
  id: string
  categoryId: string
  name: string
  description: string | null
  safetyInformation: string | null
  media: Media[]
}

export interface ProductDetails extends Product {
  variants: ProductVariant[]
}

export interface ProductInput {
  categoryId: string
  name: string
  description?: string
  safetyInformation?: string
  mediaIds?: string[]
}

export interface ProductVariant {
  id: string
  productId: string
  name: string
  specifications?: Record<string, unknown>
  insuranceAmount?: string
}

export interface VariantInput {
  name: string
  specifications?: Record<string, unknown>
  insuranceAmount?: string
}

export type ConditionGrade =
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'DAMAGED'

export interface PackageItemInput {
  variantId: string
  quantity: number
  minimumCondition?: ConditionGrade
  specifications?: Record<string, unknown>
}

export interface PackageItem extends PackageItemInput {
  id: string
}

export interface CuratedPackage {
  id: string
  name: string
  description: string
  packageType: 'CURATED'
  supportsTechnician: boolean
  technicianFee: string
  items: PackageItem[]
}

export interface PackageInput {
  name: string
  description?: string
  supportsTechnician?: boolean
  technicianFee?: string
  items: PackageItemInput[]
}

export type CategoryRequestStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'

export interface CategoryRequest {
  id: string
  name: string
  description: string | null
  status: CategoryRequestStatus
  rejectionReason: string | null
  createdAt: string
  reviewedAt: string | null
}

export interface CategoryRequestDecision {
  decision: 'APPROVE' | 'REJECT'
  rejectionReason?: string
}
