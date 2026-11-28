import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { operationsApi } from '@/features/operations/api/operationsApi'
import type {
  DeliveryTaskCreate,
  DeliveryTaskStatus,
  DeliveryTaskType,
  EmployeeInput,
} from '@/features/operations/types'

export const operationsKeys = {
  tasks: (
    status?: DeliveryTaskStatus,
    taskType?: DeliveryTaskType,
    page = 1,
    perPage = 20,
  ) =>
    [
      'operations',
      'deliveryTasks',
      { status, taskType, page, perPage },
    ] as const,
  employees: (page = 1, perPage = 20) =>
    ['operations', 'employees', { page, perPage }] as const,
  technicians: (isActive = true, page = 1, perPage = 20) =>
    [
      'operations',
      'technicians',
      { isActive, page, perPage },
    ] as const,
  conditionReport: (reportId: string) =>
    ['operations', 'conditionReports', reportId] as const,
}

export function useDeliveryTasks(
  status?: DeliveryTaskStatus,
  taskType?: DeliveryTaskType,
  page = 1,
  perPage = 20,
) {
  return useQuery({
    queryKey: operationsKeys.tasks(status, taskType, page, perPage),
    queryFn: () =>
      operationsApi.listDeliveryTasks(
        status,
        taskType,
        page,
        perPage,
      ),
  })
}

export function useCreateDeliveryTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: DeliveryTaskCreate) =>
      operationsApi.createDeliveryTask(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'deliveryTasks'],
      })
    },
  })
}

export function useAssignDeliveryTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      taskId,
      employeeId,
    }: {
      taskId: string
      employeeId: string
    }) => operationsApi.assignDeliveryTask(taskId, employeeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'deliveryTasks'],
      })
    },
  })
}

export function useEmployees(page = 1, perPage = 20) {
  return useQuery({
    queryKey: operationsKeys.employees(page, perPage),
    queryFn: () => operationsApi.listEmployees(page, perPage),
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: EmployeeInput) =>
      operationsApi.createEmployee(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'employees'],
      })
    },
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      employeeId,
      input,
    }: {
      employeeId: string
      input: EmployeeInput
    }) => operationsApi.updateEmployee(employeeId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'employees'],
      })
    },
  })
}

export function useTechnicians(
  isActive = true,
  page = 1,
  perPage = 20,
) {
  return useQuery({
    queryKey: operationsKeys.technicians(isActive, page, perPage),
    queryFn: () =>
      operationsApi.listTechnicians(isActive, page, perPage),
  })
}

export function useAssignTechnicianReservation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      reservationId,
      technicianId,
    }: {
      reservationId: string
      technicianId: string
    }) =>
      operationsApi.assignTechnicianReservation(
        reservationId,
        technicianId,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'technicians'],
      })
    },
  })
}

export function useConditionReport(reportId: string) {
  return useQuery({
    queryKey: operationsKeys.conditionReport(reportId),
    queryFn: () => operationsApi.getConditionReport(reportId),
    enabled: Boolean(reportId),
  })
}
