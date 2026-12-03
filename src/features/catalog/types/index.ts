export type ConditionGrade =
  | 'EXCELLENT'
  | 'GOOD'
  | 'FAIR'
  | 'DAMAGED'

export interface PackageItemInput {
  unitId: string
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
  technicianFee: string | null
  items: PackageItem[]
}

export interface PackageInput {
  name: string
  description?: string
  supportsTechnician?: boolean
  technicianFee?: string
  items: PackageItemInput[]
}
