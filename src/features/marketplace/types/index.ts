import type { Media as CatalogMedia } from '@/features/catalog/types'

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
  media: CatalogMedia[]
}

export interface UnitReviewDecision {
  decision: 'APPROVE' | 'REJECT' | 'REQUIRE_VERIFICATION'
  rejectionReason?: string
  notes?: string
}

export type PlatformRole =
  | 'CLIENT'
  | 'PROVIDER'
  | 'ADMIN'
  | 'EMPLOYEE'

export interface PlatformUser {
  id: string
  fullName: string
  phone: string
  isPhoneVerified: boolean
  accountStatus: 'ACTIVE' | 'SUSPENDED'
  roles?: PlatformRole[]
  providerProfile: {
    id: string
    displayName: string
    status: 'ACTIVE' | 'INACTIVE'
  } | null
  createdAt?: string
}

export interface AdminUserUpdate {
  accountStatus?: 'ACTIVE' | 'SUSPENDED'
  roles?: PlatformRole[]
}
