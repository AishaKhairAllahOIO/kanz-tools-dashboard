import { useCallback, useMemo, useState } from 'react'
import { CircleCheck, Pencil, Plus, PowerOff, Trash2 } from 'lucide-react'
import CursorPagination from '@/components/ui/CursorPagination'
import IconButton from '@/components/ui/IconButton'
import type { DataTableColumn } from '@/components/ui/DataTable'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import EmployeeFormModal from '@/features/operations/components/EmployeeFormModal'
import {
  useCreateEmployee,
  useDeleteEmployee,
  useEmployee,
  useEmployees,
  useSetEmployeeStatus,
  useUpdateEmployee,
} from '@/features/operations/hooks/useOperations'
import type {
  Employee,
  EmployeeFormSubmission,
  EmployeeStatusUpdate,
} from '@/features/operations/types'
import { getOperationsErrorMessage } from '@/features/operations/utils/getErrorMessage'

const pageSize = 25

function formatDate(value?: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('ar')
}

export default function EmployeesPage() {
  const [cursorStack, setCursorStack] = useState<Array<string | null>>([null])
  const cursor = cursorStack[cursorStack.length - 1]
  const employeesQuery = useEmployees(cursor, pageSize)
  const employees = employeesQuery.data?.data ?? []
  const createEmployee = useCreateEmployee()
  const updateEmployee = useUpdateEmployee()
  const deleteEmployee = useDeleteEmployee()
  const setEmployeeStatus = useSetEmployeeStatus()

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingEmployeeId, setEditingEmployeeId] = useState<string | null>(
    null,
  )
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(
    null,
  )
  const [notice, setNotice] = useState('')
  const employeeDetailsQuery = useEmployee(editingEmployeeId)

  const closeForm = useCallback(() => {
    if (createEmployee.isPending || updateEmployee.isPending) return

    setIsFormOpen(false)
    setEditingEmployeeId(null)
    createEmployee.reset()
    updateEmployee.reset()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createEmployee.isPending, createEmployee.reset, updateEmployee.isPending, updateEmployee.reset])

  const openCreateForm = useCallback(() => {
    createEmployee.reset()
    updateEmployee.reset()
    setEditingEmployeeId(null)
    setNotice('')
    setIsFormOpen(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createEmployee.reset, updateEmployee.reset])

  const openEditForm = useCallback((employee: Employee) => {
    createEmployee.reset()
    updateEmployee.reset()
    setEditingEmployeeId(employee.id)
    setNotice('')
    setIsFormOpen(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createEmployee.reset, updateEmployee.reset])

  const handleFormSubmit = useCallback((submission: EmployeeFormSubmission) => {
    if (submission.mode === 'create') {
      createEmployee.mutate(submission.input, {
        onSuccess: () => {
          setIsFormOpen(false)
          createEmployee.reset()
          setNotice('تم إنشاء حساب الموظف.')
        },
      })
      return
    }

    if (!editingEmployeeId) return

    updateEmployee.mutate(
      { employeeId: editingEmployeeId, input: submission.input },
      {
        onSuccess: () => {
          setIsFormOpen(false)
          setEditingEmployeeId(null)
          updateEmployee.reset()
          setNotice('تم تحديث بيانات الموظف.')
        },
      },
    )
  // editingEmployeeId is state — include it; mutation refs are stable
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingEmployeeId, createEmployee.mutate, createEmployee.reset, updateEmployee.mutate, updateEmployee.reset])

  const closeDeleteModal = useCallback(() => {
    if (deleteEmployee.isPending) return

    setEmployeeToDelete(null)
    deleteEmployee.reset()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteEmployee.isPending, deleteEmployee.reset])

  const handleDelete = useCallback(() => {
    if (!employeeToDelete) return

    deleteEmployee.mutate(employeeToDelete.id, {
      onSuccess: () => {
        setEmployeeToDelete(null)
        deleteEmployee.reset()
        setNotice('تم حذف الموظف حذفًا غير نهائي وإبطال جلساته.')
      },
    })
  // employeeToDelete is state — include it
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeToDelete, deleteEmployee.mutate, deleteEmployee.reset])

  const handleStatusChange = useCallback((
    employee: Employee,
    status: EmployeeStatusUpdate,
  ) => {
    if (employee.status === 'DELETED') return

    setNotice('')
    setEmployeeStatus.mutate(
      { employeeId: employee.id, status },
      {
        onSuccess: () => {
          setEmployeeStatus.reset()
          setNotice(
            status === 'ACTIVE'
              ? 'تم تفعيل حساب الموظف.'
              : 'تم إيقاف حساب الموظف.',
          )
        },
      },
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setEmployeeStatus.mutate, setEmployeeStatus.reset])

  const columns: DataTableColumn<Employee>[] = useMemo(() => [
    {
      key: 'name',
      header: 'اسم الموظف',
      render: (employee) => (
        <span className="font-medium">{employee.fullName}</span>
      ),
    },
    {
      key: 'phone',
      header: 'رقم الهاتف',
      render: (employee) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {employee.phone}
        </span>
      ),
    },
    {
      key: 'employeeCode',
      header: 'رمز الموظف',
      render: (employee) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {employee.employeeCode}
        </span>
      ),
    },
    {
      key: 'jobTitle',
      header: 'المسمى الوظيفي',
      render: (employee) => (
        <span className="text-text-secondary">{employee.jobTitle || '—'}</span>
      ),
    },
    {
      key: 'phoneVerifiedAt',
      header: 'التحقق من الهاتف',
      render: (employee) => (
        <span
          className={
            employee.phoneVerifiedAt
              ? 'text-success'
              : 'text-text-secondary'
          }
        >
          {employee.phoneVerifiedAt ? 'تم التحقق' : 'غير متحقق'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (employee) => (
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
            employee.status === 'ACTIVE'
              ? 'bg-success-soft text-success'
              : employee.status === 'SUSPENDED'
                ? 'bg-warning-soft text-warning'
                : 'bg-danger-soft text-danger'
          }`}
        >
          {employee.status === 'ACTIVE'
            ? 'نشط'
            : employee.status === 'SUSPENDED'
              ? 'موقوف'
              : 'محذوف'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'تاريخ الإضافة',
      render: (employee) => (
        <span className="whitespace-nowrap text-text-secondary">
          {formatDate(employee.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'whitespace-nowrap',
      render: (employee) =>
        employee.status === 'DELETED' ? (
          <span className="text-text-muted">—</span>
        ) : (
          <div className="flex items-center justify-center gap-1">
            <IconButton
              type="button"
              onClick={() => openEditForm(employee)}
              ariaLabel={`تعديل ${employee.fullName}`}
              title="تعديل"
              variant="edit"
              icon={<Pencil size={17} aria-hidden="true" />}
            />
            <IconButton
              type="button"
              onClick={() => {
                deleteEmployee.reset()
                setEmployeeToDelete(employee)
              }}
              ariaLabel={`حذف ${employee.fullName}`}
              title="حذف"
              variant="danger"
              icon={<Trash2 size={17} aria-hidden="true" />}
            />
            <IconButton
              type="button"
              onClick={() =>
                handleStatusChange(
                  employee,
                  employee.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                )
              }
              disabled={setEmployeeStatus.isPending}
              ariaLabel={
                employee.status === 'ACTIVE'
                  ? `إيقاف ${employee.fullName}`
                  : `تفعيل ${employee.fullName}`
              }
              title={employee.status === 'ACTIVE' ? 'إيقاف' : 'تفعيل'}
              variant={employee.status === 'ACTIVE' ? 'danger' : 'accept'}
              icon={
                employee.status === 'ACTIVE'
                  ? <PowerOff size={17} aria-hidden="true" />
                  : <CircleCheck size={17} aria-hidden="true" />
              }
            />
          </div>
        ),
    },
  // Stable useCallback refs — only re-create columns when these change
  ], [openEditForm, handleStatusChange, deleteEmployee.reset, setEmployeeToDelete, setEmployeeStatus.isPending])

  // Stable getRowKey — avoids new arrow function reference per render
  const getEmployeeRowKey = useCallback((employee: Employee) => employee.id, [])

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>الموظفون</h1>
          <p className="mt-1 text-text-secondary">
            إدارة حسابات موظفي الشركة وحالاتهم
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة موظف
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {employeesQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getOperationsErrorMessage(employeesQuery.error)}
          <button
            type="button"
            onClick={() => void employeesQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {setEmployeeStatus.error && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getOperationsErrorMessage(setEmployeeStatus.error)}
          <button
            type="button"
            onClick={() => setEmployeeStatus.reset()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إخفاء
          </button>
        </div>
      )}

      {employeesQuery.isError ? null : employeesQuery.isSuccess &&
        employees.length === 0 &&
        !employeesQuery.isFetching ? (
        <div
          role="status"
          className="rounded-xl border border-border bg-surface px-6 py-12 text-center"
        >
          <h2 className="text-xl font-semibold text-text-primary">
            لا يوجد موظفون حتى الآن
          </h2>
          <p className="mt-2 text-text-secondary">
            أضف أول موظف لبدء إدارة حسابات الموظفين.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <Plus size={18} aria-hidden="true" />
            إضافة أول موظف
          </button>
        </div>
      ) : (
        <DataTable
          columns={columns}
          rows={employees}
          getRowKey={getEmployeeRowKey}
          isLoading={
            employeesQuery.isLoading ||
            (employeesQuery.isFetching && employees.length === 0)
          }
          emptyMessage="لا يوجد موظفون لعرضهم."
        />
      )}

      <CursorPagination
        currentPage={cursorStack.length}
        hasPreviousPage={cursorStack.length > 1}
        hasNextPage={Boolean(
          employeesQuery.data?.meta?.hasMore &&
            employeesQuery.data.meta.nextCursor,
        )}
        isLoading={employeesQuery.isFetching}
        onPreviousPage={() =>
          setCursorStack((current) => current.slice(0, -1))
        }
        onNextPage={() => {
          const nextCursor = employeesQuery.data?.meta?.nextCursor
          if (nextCursor) {
            setCursorStack((current) => [...current, nextCursor])
          }
        }}
      />

      {isFormOpen && (
        <EmployeeFormModal
          isOpen={isFormOpen}
          mode={editingEmployeeId ? 'edit' : 'create'}
          employee={employeeDetailsQuery.data}
          isLoadingEmployee={
            Boolean(editingEmployeeId) && employeeDetailsQuery.isLoading
          }
          loadErrorMessage={
            employeeDetailsQuery.error
              ? getOperationsErrorMessage(employeeDetailsQuery.error)
              : undefined
          }
          isSubmitting={createEmployee.isPending || updateEmployee.isPending}
          errorMessage={
            createEmployee.error
              ? getOperationsErrorMessage(createEmployee.error)
              : updateEmployee.error
                ? getOperationsErrorMessage(updateEmployee.error)
                : undefined
          }
          onClose={closeForm}
          onRetryLoad={() => void employeeDetailsQuery.refetch()}
          onSubmit={handleFormSubmit}
        />
      )}

      {Boolean(employeeToDelete) && (
        <Modal
          isOpen={Boolean(employeeToDelete)}
          title="تأكيد حذف الموظف"
          onClose={closeDeleteModal}
        >
          <div className="space-y-5">
            <p className="text-text-secondary">
              هل تريد حذف حساب{' '}
              <span className="font-semibold text-text-primary">
                {employeeToDelete?.fullName}
              </span>
              ؟ سيُحذف الحساب حذفًا غير نهائي وستُبطل جلساته.
            </p>

            {deleteEmployee.error && (
              <p
                role="alert"
                className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
              >
                {getOperationsErrorMessage(deleteEmployee.error)}
              </p>
            )}

            <div className="flex justify-end gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteEmployee.isPending}
                className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteEmployee.isPending}
                className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteEmployee.isPending ? 'جارٍ الحذف...' : 'حذف الموظف'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  )
}
