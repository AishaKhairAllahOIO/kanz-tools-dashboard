export type ApprovalStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'PENDING_VERIFICATION'
  | 'APPROVED'
  | 'REJECTED'

export type ConditionGrade =
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'DAMAGED'

export type OperationalStatus =
  | 'ACTIVE'
  | 'MAINTENANCE'
  | 'UNAVAILABLE'
  | 'RETIRED'

export interface RentalPrice {
  id: string
  periodUnit: 'HOUR' | 'DAY'
  amount: string
}

export interface ProviderUnitVariant {
  id: string
  productId: string
  name: string
  specifications?: Record<string, unknown>
  insuranceAmount?: string
}

export interface ProviderUnitMedia {
  id: string
  url: string
  mediaType: 'IMAGE' | 'VIDEO'
  fileName?: string
}

export interface ProviderUnit {
  id: string
  providerId: string
  variant: ProviderUnitVariant
  title: string
  description: string
  approvalStatus: ApprovalStatus
  conditionGrade: ConditionGrade
  operationalStatus: OperationalStatus
  rejectionReason: string | null
  rentalPrices: RentalPrice[]
  media: ProviderUnitMedia[]
}

export interface UnitReviewCursorMeta {
  nextCursor: string | null
  hasMore: boolean
}

export interface UnitReviewListResponse {
  data: ProviderUnit[]
  meta?: UnitReviewCursorMeta
}

export interface UnitReviewDecision {
  status: 'APPROVED' | 'REJECTED'
  rejectionReason?: string
}

export interface CompanyUnit {
  id: string
  ownershipType: 'COMPANY_OWNED' | 'PROVIDER_OWNED'
  variantId: string
  title: string | null
  rentalPrice: string
  approvalStatus: 'DRAFT' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
  conditionGrade: ConditionGrade | null
  operationalStatus: OperationalStatus
  variant: {
    id: string
    name: string
    isActive: boolean
  } | null
  product: {
    id: string
    name: string
  } | null
  media: Array<{
    id: string
    url: string
  }>
}

export interface CompanyUnitPage {
  items: CompanyUnit[]
  nextCursor: string | null
}

export interface CreateCompanyUnitInput {
  title: string
  description?: string
  rentalPrice: number
  conditionGrade: ConditionGrade | null
  mediaIds?: string[]
}

export interface UploadedUnitMedia {
  id: string
  url: string
  mimeType: 'image/webp'
  fileSize: string
  width: number
  height: number
}
