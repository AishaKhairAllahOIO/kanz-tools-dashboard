export type DeliveryTaskType =
  | 'PICKUP_FROM_PROVIDER'
  | 'DELIVERY_TO_CLIENT'
  | 'RETURN_PICKUP'
  | 'RETURN_TO_PROVIDER'

export type DeliveryTaskStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'

export interface DeliveryTaskCreate {
  orderItemId: string
  taskType: DeliveryTaskType
  scheduledAt?: string
  notes?: string
}

export interface DeliveryTask {
  id: string
  orderId: string
  orderItemId: string
  taskType: DeliveryTaskType
  status: DeliveryTaskStatus
  employeeId: string | null
  scheduledAt: string | null
  completedAt: string | null
  notes: string | null
}

export interface EmployeeUser {
  id: string
  fullName: string
  phone: string
  isPhoneVerified: boolean
  accountStatus: 'ACTIVE' | 'SUSPENDED'
  roles?: Array<'CLIENT' | 'PROVIDER' | 'ADMIN' | 'EMPLOYEE'>
}

export interface Employee {
  id: string
  user: EmployeeUser
  employeeType: 'DELIVERY' | 'ADMINISTRATION'
}

export interface EmployeeInput {
  userId: string
  employeeType: 'DELIVERY' | 'ADMINISTRATION'
}

export interface Technician {
  id: string
  name: string
  isActive: boolean
}

export interface TechnicianReservation {
  id: string
  orderLineId: string
  technicianId: string | null
  startsAt: string
  endsAt: string
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED'
}

export interface ConditionReportMedia {
  id: string
  url: string
  mediaType: 'IMAGE' | 'VIDEO'
  fileName?: string
}

export interface ConditionReport {
  id: string
  orderItemId: string
  inspectorId: string
  stage: 'RETURN_PICKUP_FROM_CLIENT'
  conditionGrade: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'DAMAGED'
  notes: string | null
  media: ConditionReportMedia[]
  createdAt: string
  insuranceDecision: 'GOOD' | 'NOT_GOOD'
}
