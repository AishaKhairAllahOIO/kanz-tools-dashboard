import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminsApi } from '@/features/admins/api/adminsApi'
import type {
  AdminAccountStatus,
  CreateAdminAccountInput,
  UpdateAdminAccountInput,
} from '@/features/admins/types'

const defaultPageSize = 25

export const adminAccountKeys = {
  all: ['super-admin', 'admins'] as const,
  list: (cursor: string | null, pageSize: number) =>
    [...adminAccountKeys.all, { cursor, pageSize }] as const,
  detail: (adminId: string) =>
    [...adminAccountKeys.all, 'detail', adminId] as const,
}

export function useAdminAccounts(
  cursor: string | null = null,
  pageSize = defaultPageSize,
) {
  return useQuery({
    queryKey: adminAccountKeys.list(cursor, pageSize),
    queryFn: () => adminsApi.list(cursor, pageSize),
    retry: false,
    staleTime: 30_000,
  })
}

export function useAdminAccount(adminId: string | null) {
  return useQuery({
    queryKey: adminAccountKeys.detail(adminId ?? ''),
    queryFn: () => adminsApi.get(adminId ?? ''),
    enabled: Boolean(adminId),
    retry: false,
  })
}

export function useCreateAdminAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateAdminAccountInput) => adminsApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminAccountKeys.all })
    },
  })
}

export function useUpdateAdminAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      adminId,
      input,
    }: {
      adminId: string
      input: UpdateAdminAccountInput
    }) => adminsApi.update(adminId, input),
    onSuccess: (_result, { adminId }) => {
      void queryClient.invalidateQueries({ queryKey: adminAccountKeys.all })
      void queryClient.invalidateQueries({
        queryKey: adminAccountKeys.detail(adminId),
      })
    },
  })
}

export function useDeleteAdminAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (adminId: string) => adminsApi.delete(adminId),
    onSuccess: (_result, adminId) => {
      void queryClient.invalidateQueries({ queryKey: adminAccountKeys.all })
      queryClient.removeQueries({
        queryKey: adminAccountKeys.detail(adminId),
        exact: true,
      })
    },
  })
}

export function useSetAdminAccountStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      adminId,
      status,
    }: {
      adminId: string
      status: AdminAccountStatus
    }) => adminsApi.setStatus(adminId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminAccountKeys.all })
    },
  })
}
