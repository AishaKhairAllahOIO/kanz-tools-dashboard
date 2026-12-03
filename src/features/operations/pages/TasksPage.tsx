import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'
import type { DataTableColumn } from '@/components/ui/DataTable'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import DeliveryTaskFormModal from '@/features/operations/components/DeliveryTaskFormModal'
import {
  useAssignDeliveryTask,
  useCreateDeliveryTask,
  useDeliveryTasks,
  useEmployees,
} from '@/features/operations/hooks/useOperations'
import type {
  DeliveryTask,
  DeliveryTaskStatus,
  DeliveryTaskType,
  Employee,
  OrderTaskAssignmentType,
} from '@/features/operations/types'
import { getOperationsErrorMessage } from '@/features/operations/utils/getErrorMessage'

interface OrderTaskGroup {
  orderId: string
  tasks: DeliveryTask[]
}

interface TaskAssignmentTarget {
  orderId: string
  assignmentType: OrderTaskAssignmentType
  tasks: DeliveryTask[]
}

const taskTypeLabels: Record<DeliveryTaskType, string> = {
  DELIVERY_TO_CLIENT: 'توصيل إلى العميل',
  RETURN_PICKUP: 'استلام الإرجاع من العميل',
  PICKUP_FROM_OWNER: 'استلام من المالك',
  RETURN_TO_OWNER: 'إعادة إلى المالك',
}

const taskStatusLabels: Record<DeliveryTaskStatus, string> = {
  PENDING: 'معلقة',
  ASSIGNED: 'مسندة',
  IN_PROGRESS: 'قيد التنفيذ',
  COMPLETED: 'مكتملة',
  CANCELLED: 'ملغاة',
}

function formatDateTime(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleString('ar', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function TasksPage() {
  const [statusFilter, setStatusFilter] = useState<DeliveryTaskStatus | ''>('')
  const [typeFilter, setTypeFilter] = useState<DeliveryTaskType | ''>('')
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [assignmentTarget, setAssignmentTarget] =
    useState<TaskAssignmentTarget | null>(null)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [notice, setNotice] = useState('')

  const tasksQuery = useDeliveryTasks(
    statusFilter || undefined,
    typeFilter || undefined,
  )
  const employeesQuery = useEmployees(null, 100)
  const createTask = useCreateDeliveryTask()
  const assignTask = useAssignDeliveryTask()

  const employees = employeesQuery.data?.data ?? []
  const activeEmployees = employees.filter(
    (employee) => employee.status === 'ACTIVE' && employee.isActive,
  )
  const orderGroups = useMemo(() => {
    const groups = new Map<string, OrderTaskGroup>()
    for (const task of tasksQuery.data?.data ?? []) {
      const group = groups.get(task.orderId)
      if (group) {
        group.tasks.push(task)
      } else {
        groups.set(task.orderId, { orderId: task.orderId, tasks: [task] })
      }
    }
    return [...groups.values()]
  }, [tasksQuery.data?.data])

  const closeCreateModal = () => {
    if (createTask.isPending) return
    setIsCreateOpen(false)
    createTask.reset()
  }

  const handleCreateTask = (
    input: Parameters<typeof createTask.mutate>[0],
  ) => {
    createTask.mutate(input, {
      onSuccess: () => {
        setIsCreateOpen(false)
        createTask.reset()
        setNotice('تم إنشاء المهمة.')
      },
    })
  }

  const openAssignModal = (
    group: OrderTaskGroup,
    assignmentType: OrderTaskAssignmentType,
  ) => {
    const taskType =
      assignmentType === 'delivery'
        ? 'DELIVERY_TO_CLIENT'
        : 'RETURN_PICKUP'
    const tasks = group.tasks.filter((task) => task.taskType === taskType)
    if (
      tasks.length === 0 ||
      tasks.some(
        (task) => task.status !== 'PENDING' || task.assignedEmployeeId !== null,
      )
    ) {
      return
    }

    assignTask.reset()
    setSelectedEmployeeId('')
    setAssignmentTarget({ orderId: group.orderId, assignmentType, tasks })
  }

  const closeAssignModal = () => {
    if (assignTask.isPending) return
    setAssignmentTarget(null)
    setSelectedEmployeeId('')
    assignTask.reset()
  }

  const handleAssignTask = () => {
    if (!assignmentTarget || !selectedEmployeeId) return

    assignTask.mutate(
      {
        orderId: assignmentTarget.orderId,
        employeeId: selectedEmployeeId,
        assignmentType: assignmentTarget.assignmentType,
      },
      {
        onSuccess: (result) => {
          setAssignmentTarget(null)
          setSelectedEmployeeId('')
          assignTask.reset()
          setNotice(`تم إسناد ${result.taskIds.length} مهمة إلى الموظف.`)
        },
      },
    )
  }

  const columns: DataTableColumn<OrderTaskGroup>[] = [
    {
      key: 'order',
      header: 'الطلب',
      render: (group) => (
        <span dir="ltr" className="inline-block text-start font-mono text-xs">
          {group.orderId}
        </span>
      ),
    },
    {
      key: 'tasks',
      header: 'المهام والعناصر',
      render: (group) => (
        <div className="space-y-2">
          {group.tasks.map((task) => (
            <div key={task.id} className="flex flex-wrap items-center gap-2">
              <span className="text-text-secondary">
                {taskTypeLabels[task.taskType]}
              </span>
              <span dir="ltr" className="font-mono text-xs text-text-muted">
                {task.orderItemId}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  task.status === 'COMPLETED'
                    ? 'bg-success-soft text-success'
                    : task.status === 'CANCELLED'
                      ? 'bg-danger-soft text-danger'
                      : task.status === 'IN_PROGRESS'
                        ? 'bg-primary-soft text-primary'
                        : 'bg-warning-soft text-warning'
                }`}
              >
                {taskStatusLabels[task.status]}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      key: 'employee',
      header: 'الموظف المكلّف',
      render: (group) => {
        const employeeIds = [
          ...new Set(
            group.tasks
              .map((task) => task.assignedEmployeeId)
              .filter((employeeId): employeeId is string => employeeId !== null),
          ),
        ]
        if (employeeIds.length === 0) {
          return <span className="text-text-secondary">غير مسندة</span>
        }

        return (
          <div className="space-y-1">
            {employeeIds.map((employeeId) => {
              const employee = employees.find((item) => item.id === employeeId)
              return (
                <p key={employeeId} dir="auto" className="text-text-secondary">
                  {employee?.fullName ?? employeeId}
                </p>
              )
            })}
          </div>
        )
      },
    },
    {
      key: 'scheduledAt',
      header: 'المواعيد',
      render: (group) => (
        <div className="space-y-1">
          {group.tasks.map((task) => (
            <p key={task.id} className="whitespace-nowrap text-text-secondary">
              {formatDateTime(task.scheduledAt)}
            </p>
          ))}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'إجراءات الطلب',
      className: 'whitespace-nowrap',
      render: (group) => {
        const deliveryTasks = group.tasks.filter(
          (task) => task.taskType === 'DELIVERY_TO_CLIENT',
        )
        const returnTasks = group.tasks.filter(
          (task) => task.taskType === 'RETURN_PICKUP',
        )
        const canAssign = (tasks: DeliveryTask[]) =>
          tasks.length > 0 &&
          tasks.every(
            (task) =>
              task.status === 'PENDING' && task.assignedEmployeeId === null,
          )

        return (
          <div className="flex flex-col items-start gap-2">
            {canAssign(deliveryTasks) && (
              <button
                type="button"
                onClick={() => openAssignModal(group, 'delivery')}
                disabled={employeesQuery.isError || activeEmployees.length === 0}
                className="rounded-lg px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                إسناد التوصيل ({deliveryTasks.length})
              </button>
            )}
            {canAssign(returnTasks) && (
              <button
                type="button"
                onClick={() => openAssignModal(group, 'return')}
                disabled={employeesQuery.isError || activeEmployees.length === 0}
                className="rounded-lg px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                إسناد الإرجاع ({returnTasks.length})
              </button>
            )}
            {!canAssign(deliveryTasks) && !canAssign(returnTasks) && (
              <span className="text-text-muted">—</span>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>مهام التوصيل</h1>
          <p className="mt-1 text-text-secondary">
            متابعة مهام التوصيل والاستلام وإسنادها إلى الموظفين
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            createTask.reset()
            setNotice('')
            setIsCreateOpen(true)
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إنشاء مهمة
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

      {tasksQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getOperationsErrorMessage(tasksQuery.error)}
          <button
            type="button"
            onClick={() => void tasksQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {employeesQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          تعذّر تحميل قائمة الموظفين، لذلك لا يمكن إسناد المهام حاليًا.{' '}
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium text-text-secondary">
          حالة المهمة
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as DeliveryTaskStatus | '')
            }
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">كل الحالات</option>
            <option value="PENDING">معلقة</option>
            <option value="ASSIGNED">مسندة</option>
            <option value="IN_PROGRESS">قيد التنفيذ</option>
            <option value="COMPLETED">مكتملة</option>
            <option value="CANCELLED">ملغاة</option>
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-2 text-sm font-medium text-text-secondary">
          نوع المهمة
          <select
            value={typeFilter}
            onChange={(event) =>
              setTypeFilter(event.target.value as DeliveryTaskType | '')
            }
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">كل الأنواع</option>
            <option value="DELIVERY_TO_CLIENT">توصيل إلى العميل</option>
            <option value="RETURN_PICKUP">استلام الإرجاع من العميل</option>
            <option value="PICKUP_FROM_OWNER">استلام من المالك</option>
            <option value="RETURN_TO_OWNER">إعادة إلى المالك</option>
          </select>
        </label>
      </div>

      <DataTable
        columns={columns}
        rows={orderGroups}
        getRowKey={(group) => group.orderId}
        isLoading={tasksQuery.isLoading}
        emptyMessage="لا توجد طلبات تطابق المرشحات."
      />

      <DeliveryTaskFormModal
        isOpen={isCreateOpen}
        isSubmitting={createTask.isPending}
        errorMessage={
          createTask.error
            ? getOperationsErrorMessage(createTask.error)
            : undefined
        }
        onClose={closeCreateModal}
        onSubmit={handleCreateTask}
      />

      <Modal
        isOpen={Boolean(assignmentTarget)}
        title={
          assignmentTarget?.assignmentType === 'return'
            ? 'إسناد مهام الإرجاع'
            : 'إسناد مهام التوصيل'
        }
        onClose={closeAssignModal}
      >
        <div className="space-y-5">
          <p className="text-sm text-text-secondary">
            سيتم إسناد {assignmentTarget?.tasks.length ?? 0} مهمة للطلب{' '}
            <span dir="ltr" className="font-mono text-xs">
              {assignmentTarget?.orderId}
            </span>{' '}
            إلى الموظف المحدد.
          </p>

          {employeesQuery.isLoading ? (
            <p role="status" className="text-sm text-text-secondary">
              جارٍ تحميل الموظفين...
            </p>
          ) : employeesQuery.error ? (
            <p role="alert" className="text-sm text-danger">
              {getOperationsErrorMessage(employeesQuery.error)}
            </p>
          ) : activeEmployees.length === 0 ? (
            <p role="status" className="text-sm text-text-secondary">
              لا يوجد موظفون نشطون متاحون للإسناد.
            </p>
          ) : (
            <div>
              <label
                htmlFor="task-employee"
                className="mb-2 block font-medium text-text-primary"
              >
                الموظف
              </label>
              <select
                id="task-employee"
                value={selectedEmployeeId}
                onChange={(event) => setSelectedEmployeeId(event.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">اختر موظفًا</option>
                {activeEmployees.map((employee: Employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName} — {employee.employeeCode}
                  </option>
                ))}
              </select>
            </div>
          )}

          {employeesQuery.data?.meta?.hasMore && (
            <p className="text-xs text-text-secondary">
              يتم عرض أول 100 موظف فقط في قائمة الإسناد.
            </p>
          )}

          {assignTask.error && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {getOperationsErrorMessage(assignTask.error)}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={closeAssignModal}
              disabled={assignTask.isPending}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleAssignTask}
              disabled={
                assignTask.isPending ||
                !selectedEmployeeId ||
                activeEmployees.length === 0
              }
              className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {assignTask.isPending ? 'جارٍ الإسناد...' : 'تأكيد الإسناد'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
