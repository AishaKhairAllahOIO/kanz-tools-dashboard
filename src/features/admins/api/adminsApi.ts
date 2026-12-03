import { apiClient } from '@/shared/api/client'
import type {
  AdminAccount,
  AdminAccountListPayload,
  AdminAccountListResponse,
  AdminAccountStatus,
  CreateAdminAccountInput,
  UpdateAdminAccountInput,
} from '@/features/admins/types'

const adminsPath = '/super-admin/admins'

export const adminsApi = {
  async list(
    cursor: string | null,
    pageSize: number,
  ): Promise<AdminAccountListResponse> {
    const { data } = await apiClient.get<{ data: AdminAccountListPayload }>(
      adminsPath,
      {
      params: { cursor: cursor ?? undefined, pageSize },
      },
    )
    return {
      data: data.data.items,
      meta: {
        nextCursor: data.data.nextCursor,
        hasMore: data.data.nextCursor !== null,
      },
    }
  },

  async get(adminId: string): Promise<AdminAccount> {
    const { data } = await apiClient.get<{ data: AdminAccount }>(
      `${adminsPath}/${adminId}`,
    )
    return data.data
  },

  async create(input: CreateAdminAccountInput): Promise<void> {
    await apiClient.post(adminsPath, input)
  },

  async update(
    adminId: string,
    input: UpdateAdminAccountInput,
  ): Promise<void> {
    await apiClient.patch(`${adminsPath}/${adminId}`, input)
  },

  async delete(adminId: string): Promise<void> {
    await apiClient.delete(`${adminsPath}/${adminId}`)
  },

  async setStatus(
    adminId: string,
    status: AdminAccountStatus,
  ): Promise<void> {
    await apiClient.patch(`${adminsPath}/${adminId}/status`, { status })
  },
}
