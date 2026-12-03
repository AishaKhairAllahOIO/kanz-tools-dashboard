export type DeliveryTaskType =
  | 'DELIVERY_TO_CLIENT'
  | 'RETURN_PICKUP'
  | 'PICKUP_FROM_OWNER'
  | 'RETURN_TO_OWNER'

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
  unitId: string
  taskType: DeliveryTaskType
  status: DeliveryTaskStatus
  assignedEmployeeId: string | null
  assignedBy: string | null
  assignedAt: string | null
  scheduledAt: string | null
  startedAt: string | null
  completedAt: string | null
  createdAt: string
}

export interface DeliveryTaskListPayload {
  items: DeliveryTask[]
  nextCursor: string | null
}

export type OrderTaskAssignmentType = 'delivery' | 'return'

export interface OrderTaskAssignmentResult {
  orderId: string
  employeeId: string
  taskIds: string[]
}

export type EmployeeStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED'
export type EmployeeStatusUpdate = Exclude<EmployeeStatus, 'DELETED'>

export interface Employee {
  id: string
  userId: string
  fullName: string
  phone: string
  status: EmployeeStatus
  phoneVerifiedAt: string | null
  employeeCode: string
  jobTitle: string | null
  isActive: boolean
  createdAt?: string
  updatedAt?: string
  deletedAt?: string | null
}

export interface EmployeeInput {
  fullName: string
  phone: string
  initialPassword: string
  employeeCode: string
  jobTitle?: string
}

export interface EmployeeUpdate {
  fullName?: string
  phone?: string
  employeeCode?: string
  jobTitle?: string | null
}

export type EmployeeFormSubmission =
  | { mode: 'create'; input: EmployeeInput }
  | { mode: 'edit'; input: EmployeeUpdate }

export interface EmployeeListMeta {
  nextCursor: string | null
  hasMore: boolean
}

export interface EmployeeListPayload {
  items: Employee[]
  nextCursor: string | null
}

export interface EmployeeListResponse {
  data: Employee[]
  meta: EmployeeListMeta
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
