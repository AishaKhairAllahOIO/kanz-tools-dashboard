export type AdminAccountStatus = 'ACTIVE' | 'SUSPENDED'
export type AdminAccountState = AdminAccountStatus | 'DELETED'

export interface AdminAccount {
  id: string
  fullName: string
  phone: string
  status: AdminAccountState
}

export interface AdminAccountCursorMeta {
  nextCursor: string | null
  hasMore: boolean
}

export interface AdminAccountListResponse {
  data: AdminAccount[]
  meta: AdminAccountCursorMeta
}

export interface AdminAccountListPayload {
  items: AdminAccount[]
  nextCursor: string | null
}

export interface CreateAdminAccountInput {
  fullName: string
  phone: string
  initialPassword: string
}

export interface UpdateAdminAccountInput {
  fullName: string
}

export type AdminAccountFormSubmission =
  | { mode: 'create'; input: CreateAdminAccountInput }
  | { mode: 'edit'; input: UpdateAdminAccountInput }
