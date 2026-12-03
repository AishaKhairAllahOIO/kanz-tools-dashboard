import { ApiError, apiClient, unwrapSuccess } from '@/shared/api/client'
import type { PageMeta, SuccessEnvelope } from '@/shared/types/api'
import type {
  DeliveryTask,
  DeliveryTaskCreate,
  DeliveryTaskListPayload,
  DeliveryTaskStatus,
  DeliveryTaskType,
  Employee,
  EmployeeInput,
  EmployeeListPayload,
  EmployeeListResponse,
  EmployeeStatusUpdate,
  EmployeeUpdate,
  OrderTaskAssignmentResult,
  OrderTaskAssignmentType,
  Technician,
  TechnicianReservation,
  ConditionReport,
} from '@/features/operations/types'

const employeeAccountsPath = '/admin/employee-accounts'

export const operationsApi = {
  async listDeliveryTasks(
    status?: DeliveryTaskStatus,
    taskType?: DeliveryTaskType,
  ): Promise<{ data: DeliveryTask[] }> {
    const response = await apiClient.get<
      SuccessEnvelope<DeliveryTaskListPayload>
    >('/admin/delivery/tasks', { params: { status, taskType } })
    const { items } = response.data.data
    if (!Array.isArray(items)) {
      throw new ApiError('The delivery task list response must contain an items array.', {
        status: response.status,
      })
    }

    return { data: items }
  },

  async createDeliveryTask(
    input: DeliveryTaskCreate,
  ): Promise<DeliveryTask> {
    const response = await apiClient.post<SuccessEnvelope<DeliveryTask>>(
      '/admin/delivery/tasks',
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async assignOrderTasks(
    orderId: string,
    employeeId: string,
    assignmentType: OrderTaskAssignmentType,
  ): Promise<OrderTaskAssignmentResult> {
    const assignmentPath =
      assignmentType === 'delivery'
        ? 'delivery-assignment'
        : 'return-assignment'
    const response = await apiClient.patch<
      SuccessEnvelope<OrderTaskAssignmentResult>
    >(
      `/admin/orders/${orderId}/${assignmentPath}`,
      { employeeId },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async listEmployees(
    cursor: string | null = null,
    pageSize = 25,
  ): Promise<EmployeeListResponse> {
    const response = await apiClient.get<SuccessEnvelope<EmployeeListPayload>>(
      employeeAccountsPath,
      { params: { cursor: cursor ?? undefined, pageSize } },
    )
    const { items, nextCursor } = response.data.data
    if (!Array.isArray(items)) {
      throw new ApiError('The employee list response must contain an items array.', {
        status: response.status,
      })
    }

    return {
      data: items,
      meta: {
        nextCursor,
        hasMore: nextCursor !== null,
      },
    }
  },

  async getEmployee(employeeId: string): Promise<Employee> {
    const response = await apiClient.get<SuccessEnvelope<Employee>>(
      `${employeeAccountsPath}/${employeeId}`,
    )
    return unwrapSuccess(response)
  },

  async createEmployee(input: EmployeeInput): Promise<Employee> {
    const response = await apiClient.post<SuccessEnvelope<Employee>>(
      employeeAccountsPath,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async updateEmployee(
    employeeId: string,
    input: EmployeeUpdate,
  ): Promise<Employee> {
    const response = await apiClient.patch<SuccessEnvelope<Employee>>(
      `${employeeAccountsPath}/${employeeId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async deleteEmployee(employeeId: string): Promise<void> {
    await apiClient.delete(`${employeeAccountsPath}/${employeeId}`)
  },

  async setEmployeeStatus(
    employeeId: string,
    status: EmployeeStatusUpdate,
  ): Promise<void> {
    await apiClient.patch(
      `${employeeAccountsPath}/${employeeId}/status`,
      { status },
      { headers: { 'Content-Type': 'application/json' } },
    )
  },

  async listTechnicians(
    isActive = true,
    page = 1,
    perPage = 20,
  ): Promise<{ data: Technician[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<Technician[]>>(
      '/admin/technicians',
      { params: { isActive, page, perPage } },
    )
    return { data: response.data.data, meta: response.data.meta }
  },

  async assignTechnicianReservation(
    reservationId: string,
    technicianId: string,
  ): Promise<TechnicianReservation> {
    const response = await apiClient.post<
      SuccessEnvelope<TechnicianReservation>
    >(
      `/admin/technician-reservations/${reservationId}/assign`,
      { technicianId },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async getConditionReport(
    reportId: string,
  ): Promise<ConditionReport> {
    const response = await apiClient.get<SuccessEnvelope<ConditionReport>>(
      `/condition-reports/${reportId}`,
    )
    return unwrapSuccess(response)
  },
}
