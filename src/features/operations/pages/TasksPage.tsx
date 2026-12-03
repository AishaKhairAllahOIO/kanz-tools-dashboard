import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import {
  useAssignDeliveryTask,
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

function getTaskStatusClassName(status: DeliveryTaskStatus): string {
  if (status === 'COMPLETED') return 'bg-success-soft text-success'
  if (status === 'CANCELLED') return 'bg-danger-soft text-danger'
  if (status === 'IN_PROGRESS') return 'bg-primary-soft text-primary'
  return 'bg-warning-soft text-warning'
}

export default function TasksPage() {
  const [statusFilter, setStatusFilter] = useState<DeliveryTaskStatus | ''>('')
  const [typeFilter, setTypeFilter] = useState<DeliveryTaskType | ''>('')
  const [assignmentTarget, setAssignmentTarget] =
    useState<TaskAssignmentTarget | null>(null)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [notice, setNotice] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [copyError, setCopyError] = useState('')

  const tasksQuery = useDeliveryTasks()
  const employeesQuery = useEmployees(null, 100)
  const assignTask = useAssignDeliveryTask()

  const employees = employeesQuery.data?.data ?? []
  const activeEmployees = employees.filter(
    (employee) => employee.status === 'ACTIVE' && employee.isActive,
  )
  const selectedEmployee = activeEmployees.find(
    (employee) => employee.id === selectedEmployeeId,
  )
  const orderGroups = useMemo(() => {
    const groups = new Map<string, OrderTaskGroup>()
    for (const task of tasksQuery.data?.data ?? []) {
      const group = groups.get(task.orderId)
      if (group) {
        group.tasks.push(task)
      } else {
        groups.set(task.orderId, {
          orderId: task.orderId,
          tasks: [task],
        })
      }
    }
    return [...groups.values()]
  }, [tasksQuery.data?.data])
  const visibleOrderGroups = useMemo(
    () =>
      orderGroups.filter((group) =>
        group.tasks.some(
          (task) =>
            (!statusFilter || task.status === statusFilter) &&
            (!typeFilter || task.taskType === typeFilter),
        ),
      ),
    [orderGroups, statusFilter, typeFilter],
  )

  const getAssignableTasks = (
    group: OrderTaskGroup,
    assignmentType: OrderTaskAssignmentType,
  ) => {
    const taskType =
      assignmentType === 'delivery' ? 'DELIVERY_TO_CLIENT' : 'RETURN_PICKUP'
    return group.tasks.filter((task) => task.taskType === taskType)
  }

  const canAssignTasks = (tasks: DeliveryTask[]) =>
    tasks.length > 0 &&
    tasks.every(
      (task) => task.status === 'PENDING' && task.assignedEmployeeId === null,
    )

  const copyId = async (id: string) => {
    setCopyError('')
    if (!navigator.clipboard?.writeText) {
      setCopyError('تعذّر الوصول إلى الحافظة لنسخ المعرّف.')
      return
    }

    try {
      await navigator.clipboard.writeText(id)
      setCopiedId(id)
    } catch {
      setCopiedId(null)
      setCopyError('تعذّر نسخ المعرّف. تحقق من صلاحية الحافظة وحاول مجددًا.')
    }
  }

  const copyIdButton = (id: string, label: string) => (
    <div className="inline-flex max-w-full flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-text-secondary">{label}</span>
      <code
        dir="ltr"
        title={id}
        className="rounded-md bg-surface-muted px-2 py-1 text-xs text-text-primary"
      >
        {id.length > 14 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id}
      </code>
      <button
        type="button"
        onClick={() => void copyId(id)}
        aria-label={`${copiedId === id ? 'تم نسخ' : 'نسخ'} ${label}`}
        title={copiedId === id ? 'تم النسخ' : `نسخ ${label}`}
        className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-text-secondary transition hover:border-primary/40 hover:bg-primary-soft hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {copiedId === id ? (
          <Check size={14} aria-hidden="true" />
        ) : (
          <Copy size={14} aria-hidden="true" />
        )}
        {copiedId === id ? 'تم النسخ' : 'نسخ'}
      </button>
    </div>
  )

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

  if (tasksQuery.isLoading) {
    return <LoadingSpinner label="جارٍ تحميل الطلبات والمهام..." fullPage />
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">مهام التوصيل</h1>
          <p className="mt-1 text-text-secondary">
            تابع الطلبات ومهام التوصيل والاستلام، وأسند المهام إلى الموظفين.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-text-secondary">إجمالي الطلبات</p>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {orderGroups.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-text-secondary">إجمالي المهام</p>
          <p className="mt-2 text-2xl font-bold text-text-primary">
            {tasksQuery.data?.data.length ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-text-secondary">بانتظار الإسناد</p>
          <p className="mt-2 text-2xl font-bold text-warning">
            {(tasksQuery.data?.data ?? []).filter(
              (task) =>
                task.status === 'PENDING' &&
                task.assignedEmployeeId === null,
            ).length}
          </p>
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {copyError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {copyError}
        </p>
      )}

      {copiedId && !copyError && (
        <p role="status" className="text-sm text-success">
          تم نسخ المعرّف إلى الحافظة.
        </p>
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

      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="font-semibold text-text-primary">تصفية المهام</h2>
          <p className="mt-1 text-sm text-text-secondary">
            اختر الحالة أو النوع. سيظل عرض جميع مهام الطلب الواحد معًا.
          </p>
        </div>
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
      </div>

      {tasksQuery.isError ? null : visibleOrderGroups.length === 0 ? (
        <div
          role="status"
          className="rounded-xl border border-border bg-surface px-6 py-12 text-center"
        >
          <h2 className="text-lg font-semibold text-text-primary">
            {orderGroups.length === 0
              ? 'لا توجد مهام توصيل حاليًا'
              : 'لا توجد طلبات مطابقة'}
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            {orderGroups.length === 0
              ? 'ستظهر هنا الطلبات عند توفر مهام توصيل أو استلام.'
              : 'جرّب تغيير المرشحات لعرض طلبات أخرى.'}
          </p>
          {orderGroups.length > 0 && (statusFilter || typeFilter) && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('')
                setTypeFilter('')
              }}
              className="mt-4 rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted"
            >
              مسح المرشحات
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {visibleOrderGroups.map((group) => {
            const deliveryTasks = getAssignableTasks(group, 'delivery')
            const returnTasks = getAssignableTasks(group, 'return')
            const assignedEmployees = [
              ...new Set(
                group.tasks
                  .map((task) => task.assignedEmployeeId)
                  .filter(
                    (employeeId): employeeId is string =>
                      employeeId !== null,
                  ),
              ),
            ]

            return (
              <article
                key={group.orderId}
                className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm"
              >
                <header className="flex flex-col gap-4 border-b border-border bg-surface-muted/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-text-secondary">
                      طلب · {group.tasks.length} مهام
                    </p>
                    <div className="mt-2">
                      {copyIdButton(group.orderId, 'معرّف الطلب')}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {canAssignTasks(deliveryTasks) && (
                      <button
                        type="button"
                        onClick={() => openAssignModal(group, 'delivery')}
                        disabled={
                          employeesQuery.isError || activeEmployees.length === 0
                        }
                        className="rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        إسناد التوصيل · {deliveryTasks.length}
                      </button>
                    )}
                    {canAssignTasks(returnTasks) && (
                      <button
                        type="button"
                        onClick={() => openAssignModal(group, 'return')}
                        disabled={
                          employeesQuery.isError || activeEmployees.length === 0
                        }
                        className="rounded-lg border border-primary/30 bg-surface px-3.5 py-2 text-sm font-semibold text-primary transition hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        إسناد استلام الإرجاع · {returnTasks.length}
                      </button>
                    )}
                    {assignedEmployees.length > 0 && (
                      <span className="text-xs text-text-secondary">
                        {assignedEmployees.length} موظف مسند
                      </span>
                    )}
                  </div>
                </header>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-sm">
                    <thead className="bg-surface-muted text-xs text-text-secondary">
                      <tr>
                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                          نوع المهمة
                        </th>
                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                          الحالة
                        </th>
                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                          عنصر الطلب
                        </th>
                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                          الوحدة
                        </th>
                        <th scope="col" className="px-4 py-3 text-start font-semibold">
                          الموظف المكلّف
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {group.tasks.map((task) => {
                        const employee = employees.find(
                          (item) => item.id === task.assignedEmployeeId,
                        )

                        return (
                          <tr
                            key={task.id}
                            className="transition-colors hover:bg-surface-muted/50"
                          >
                            <td className="whitespace-nowrap px-4 py-4 font-medium text-text-primary">
                              {taskTypeLabels[task.taskType]}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getTaskStatusClassName(task.status)}`}
                              >
                                {taskStatusLabels[task.status]}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              {copyIdButton(
                                task.orderItemId,
                                'معرّف عنصر الطلب',
                              )}
                            </td>
                            <td className="px-4 py-4">
                              {copyIdButton(task.unitId, 'معرّف الوحدة')}
                            </td>
                            <td className="px-4 py-4">
                              {employee ? (
                                <span className="font-medium text-text-primary">
                                  {employee.fullName}
                                </span>
                              ) : task.assignedEmployeeId ? (
                                copyIdButton(
                                  task.assignedEmployeeId,
                                  'معرّف الموظف',
                                )
                              ) : (
                                <span className="text-text-secondary">
                                  بانتظار الإسناد
                                </span>
                              )}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(assignmentTarget)}
        title={
          assignmentTarget?.assignmentType === 'return'
            ? 'إسناد استلام الإرجاع'
            : 'إسناد مهام التوصيل'
        }
        onClose={closeAssignModal}
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-primary/20 bg-primary-soft p-4">
            <p className="text-sm font-semibold text-primary">
              {assignmentTarget?.assignmentType === 'return'
                ? 'إسناد مهام استلام الإرجاع'
                : 'إسناد مهام التوصيل'}
            </p>
            <p className="mt-1 text-sm text-text-secondary">
              سيتم إسناد {assignmentTarget?.tasks.length ?? 0} مهمة{' '}
              {assignmentTarget?.assignmentType === 'return'
                ? 'استلام إرجاع'
                : 'توصيل'}{' '}
              لهذا الطلب إلى الموظف الذي تختاره.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="text-xs text-text-secondary">عدد المهام</p>
                <p className="mt-1 font-semibold text-text-primary">
                  {assignmentTarget?.tasks.length ?? 0} مهمة
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3">
                {assignmentTarget &&
                  copyIdButton(assignmentTarget.orderId, 'معرّف الطلب')}
              </div>
            </div>
          </div>

          {employeesQuery.isLoading ? (
            <LoadingSpinner
              label="جارٍ تحميل قائمة الموظفين..."
              size="small"
              className="min-h-24 rounded-xl border border-border bg-surface-muted p-4"
            />
          ) : employeesQuery.error ? (
            <p
              role="alert"
              className="rounded-xl border border-danger/40 bg-danger-soft p-4 text-sm text-danger"
            >
              {getOperationsErrorMessage(employeesQuery.error)}
            </p>
          ) : activeEmployees.length === 0 ? (
            <p
              role="status"
              className="rounded-xl border border-warning/40 bg-warning-soft p-4 text-sm text-text-primary"
            >
              لا يوجد موظفون نشطون متاحون للإسناد.
            </p>
          ) : (
            <div className="rounded-xl border border-border p-4">
              <label
                htmlFor="task-employee"
                className="mb-1 block font-semibold text-text-primary"
              >
                اختر الموظف المسؤول
              </label>
              <p className="mb-3 text-sm text-text-secondary">
                الموظفون النشطون المتاحون: {activeEmployees.length}
              </p>
              <select
                id="task-employee"
                value={selectedEmployeeId}
                onChange={(event) => setSelectedEmployeeId(event.target.value)}
                disabled={assignTask.isPending}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-3 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">اختر موظفًا</option>
                {activeEmployees.map((employee: Employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.fullName} · {employee.employeeCode}
                  </option>
                ))}
              </select>
              {selectedEmployee && (
                <div className="mt-3 flex items-center gap-3 rounded-lg bg-surface-muted p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-soft font-semibold text-primary">
                    {selectedEmployee.fullName.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-text-primary">
                      {selectedEmployee.fullName}
                    </p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {selectedEmployee.employeeCode} · {selectedEmployee.phone}
                    </p>
                  </div>
                </div>
              )}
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

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeAssignModal}
              disabled={assignTask.isPending}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-28"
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
              className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:min-w-44"
            >
              {assignTask.isPending
                ? 'جارٍ الإسناد...'
                : assignmentTarget?.assignmentType === 'return'
                  ? 'تأكيد إسناد الاستلام'
                  : 'تأكيد إسناد التوصيل'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
