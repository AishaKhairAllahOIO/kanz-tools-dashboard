import { apiClient, unwrapSuccess } from '@/shared/api/client'
import type { PageMeta, SuccessEnvelope } from '@/shared/types/api'
import type {
  DeliveryTask,
  DeliveryTaskCreate,
  DeliveryTaskStatus,
  DeliveryTaskType,
  Employee,
  EmployeeInput,
  Technician,
  TechnicianReservation,
  ConditionReport,
} from '@/features/operations/types'

export const operationsApi = {
  async listDeliveryTasks(
    status?: DeliveryTaskStatus,
    taskType?: DeliveryTaskType,
    page = 1,
    perPage = 20,
  ): Promise<{ data: DeliveryTask[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<DeliveryTask[]>>(
      '/admin/delivery/tasks',
      { params: { status, taskType, page, perPage } },
    )
    return { data: response.data.data, meta: response.data.meta }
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

  async assignDeliveryTask(
    taskId: string,
    employeeId: string,
  ): Promise<DeliveryTask> {
    const response = await apiClient.post<SuccessEnvelope<DeliveryTask>>(
      `/admin/delivery/tasks/${taskId}/assign`,
      { employeeId },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async listEmployees(
    page = 1,
    perPage = 20,
  ): Promise<{ data: Employee[]; meta?: PageMeta }> {
    const response = await apiClient.get<SuccessEnvelope<Employee[]>>(
      '/admin/employees',
      { params: { page, perPage } },
    )
    return { data: response.data.data, meta: response.data.meta }
  },

  async createEmployee(input: EmployeeInput): Promise<Employee> {
    const response = await apiClient.post<SuccessEnvelope<Employee>>(
      '/admin/employees',
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
  },

  async updateEmployee(
    employeeId: string,
    input: EmployeeInput,
  ): Promise<Employee> {
    const response = await apiClient.patch<SuccessEnvelope<Employee>>(
      `/admin/employees/${employeeId}`,
      input,
      { headers: { 'Content-Type': 'application/json' } },
    )
    return unwrapSuccess(response)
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
