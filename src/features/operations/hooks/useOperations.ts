import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { operationsApi } from '@/features/operations/api/operationsApi'
import type {
  DeliveryTaskCreate,
  DeliveryTaskStatus,
  DeliveryTaskType,
  EmployeeInput,
  EmployeeStatusUpdate,
  EmployeeUpdate,
  OrderTaskAssignmentType,
} from '@/features/operations/types'

export const operationsKeys = {
  tasks: (
    status?: DeliveryTaskStatus,
    taskType?: DeliveryTaskType,
  ) =>
    ['operations', 'deliveryTasks', { status, taskType }] as const,
  employees: (cursor: string | null = null, pageSize = 25) =>
    ['operations', 'employees', 'cursor-response-v1', { cursor, pageSize }] as const,
  employee: (employeeId: string) =>
    ['operations', 'employees', employeeId] as const,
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
) {
  return useQuery({
    queryKey: operationsKeys.tasks(status, taskType),
    queryFn: () => operationsApi.listDeliveryTasks(status, taskType),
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
      orderId,
      employeeId,
      assignmentType,
    }: {
      orderId: string
      employeeId: string
      assignmentType: OrderTaskAssignmentType
    }) => operationsApi.assignOrderTasks(orderId, employeeId, assignmentType),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'deliveryTasks'],
      })
    },
  })
}

export function useEmployees(cursor: string | null = null, pageSize = 25) {
  return useQuery({
    queryKey: operationsKeys.employees(cursor, pageSize),
    queryFn: () => operationsApi.listEmployees(cursor, pageSize),
  })
}

export function useEmployee(employeeId: string | null) {
  return useQuery({
    queryKey: operationsKeys.employee(employeeId ?? ''),
    queryFn: () => operationsApi.getEmployee(employeeId ?? ''),
    enabled: Boolean(employeeId),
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
      input: EmployeeUpdate
    }) => operationsApi.updateEmployee(employeeId, input),
    onSuccess: (_employee, { employeeId }) => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'employees'],
      })
      void queryClient.invalidateQueries({
        queryKey: operationsKeys.employee(employeeId),
      })
    },
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (employeeId: string) =>
      operationsApi.deleteEmployee(employeeId),
    onSuccess: (_result, employeeId) => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'employees'],
      })
      queryClient.removeQueries({
        queryKey: operationsKeys.employee(employeeId),
        exact: true,
      })
    },
  })
}

export function useSetEmployeeStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      employeeId,
      status,
    }: {
      employeeId: string
      status: EmployeeStatusUpdate
    }) => operationsApi.setEmployeeStatus(employeeId, status),
    onSuccess: (_result, { employeeId }) => {
      void queryClient.invalidateQueries({
        queryKey: ['operations', 'employees'],
      })
      void queryClient.invalidateQueries({
        queryKey: operationsKeys.employee(employeeId),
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
