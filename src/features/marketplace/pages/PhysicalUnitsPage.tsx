import { useCallback, useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import CursorPagination from '@/components/ui/CursorPagination'
import IconButton from '@/components/ui/IconButton'
import DataTable from '@/components/ui/DataTable'
import type { DataTableColumn } from '@/components/ui/DataTable'
import CompanyUnitFormModal from '@/features/marketplace/components/CompanyUnitFormModal'
import {
  useAvailableCompanyUnits,
  useCreateCompanyUnit,
} from '@/features/marketplace/hooks/usePhysicalUnits'
import type {
  CompanyUnit,
  CreateCompanyUnitInput,
} from '@/features/marketplace/types'
import { ApiError } from '@/shared/api/client'

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.'
    if (error.status === 403) return 'ليس لديك صلاحية لإدارة وحدات الشركة.'
    if (error.status === 413) return 'إحدى الصور أكبر من الحد المسموح.'
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. حاول مجددًا بعد قليل.'
    }
    return error.message
  }

  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

const conditionLabels: Record<string, string> = {
  EXCELLENT: 'ممتازة',
  GOOD: 'جيدة',
  FAIR: 'مقبولة',
  DAMAGED: 'متضررة',
}

export default function PhysicalUnitsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [cursor, setCursor] = useState<string | null>(null)
  const [cursorHistory, setCursorHistory] = useState<(string | null)[]>([])
  const unitsQuery = useAvailableCompanyUnits(cursor)
  const createUnit = useCreateCompanyUnit()
  const units = unitsQuery.data?.items ?? []

  const closeCreateModal = useCallback(() => {
    if (createUnit.isPending) return
    setIsCreateModalOpen(false)
    createUnit.reset()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createUnit.isPending, createUnit.reset])

  const handleCreate = useCallback((
    input: CreateCompanyUnitInput,
    files: File[],
  ) => {
    createUnit.mutate(
      { input, files },
      {
        onSuccess: () => {
          setIsCreateModalOpen(false)
          createUnit.reset()
          setCursor(null)
          setCursorHistory([])
          setNotice('تمت إضافة الوحدة بنجاح.')
        },
      },
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createUnit.mutate, createUnit.reset])

  const columns: DataTableColumn<CompanyUnit>[] = useMemo(() => [
    {
      key: 'title',
      header: 'اسم الوحدة',
      render: (unit) => (
        <span className="font-medium">{unit.title || '—'}</span>
      ),
    },
    {
      key: 'rentalPrice',
      header: 'سعر الإيجار',
      render: (unit) => (
        <span className="text-text-secondary">{unit.rentalPrice} ل.س</span>
      ),
    },
    {
      key: 'condition',
      header: 'الحالة',
      render: (unit) => (
        <span className="text-text-secondary">
          {unit.conditionGrade
            ? conditionLabels[unit.conditionGrade]
            : 'غير محددة'}
        </span>
      ),
    },
    {
      key: 'media',
      header: 'الصور',
      render: (unit) => {
        const firstMedia = unit.media[0]
        return (
          <div className="flex items-center justify-center gap-2 text-text-secondary">
            {firstMedia && (
              <img
                src={firstMedia.url}
                alt={unit.title ?? 'صورة الوحدة'}
                className="h-10 w-10 rounded-md object-cover"
              />
            )}
            <span>{unit.media.length}</span>
          </div>
        )
      },
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'whitespace-nowrap',
      render: (unit) => (
        <div className="flex items-center justify-center gap-1">
          <IconButton
            type="button"
            disabled
            ariaLabel={`تعديل ${unit.title ?? 'الوحدة'}`}
            title="التعديل غير متاح حاليًا"
            variant="edit"
            icon={<Pencil size={17} aria-hidden="true" />}
          />
          <IconButton
            type="button"
            disabled
            ariaLabel={`حذف ${unit.title ?? 'الوحدة'}`}
            title="الحذف غير متاح حاليًا"
            variant="danger"
            icon={<Trash2 size={17} aria-hidden="true" />}
          />
        </div>
      ),
    },
  // Column definitions are static — action buttons are disabled placeholders
  ], [])

  const openCreateModal = useCallback(() => {
    setNotice('')
    createUnit.reset()
    setIsCreateModalOpen(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createUnit.reset])

  const getUnitRowKey = useCallback((unit: CompanyUnit) => unit.id, [])

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>الوحدات الفعلية</h1>
          <p className="mt-1 text-text-secondary">
            إضافة وحدات مملوكة للشركة وإرفاق صورها
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة وحدة
        </button>
      </div>

      <p className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary">
        يعرض الجدول الوحدات المتاحة التي يعيدها الخادم؛ الوحدات غير المتاحة قد لا
        تظهر في هذه القائمة.
      </p>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {unitsQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(unitsQuery.error)}
          <button
            type="button"
            onClick={() => void unitsQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={units}
        getRowKey={getUnitRowKey}
        isLoading={unitsQuery.isLoading || unitsQuery.isFetching}
        emptyMessage={
          cursor !== null || unitsQuery.data?.nextCursor
            ? 'لا توجد وحدات مملوكة للشركة في هذه الصفحة.'
            : 'لا توجد وحدات متاحة مملوكة للشركة حاليًا.'
        }
      />

      <CursorPagination
        currentPage={cursorHistory.length + 1}
        hasPreviousPage={cursorHistory.length > 0}
        hasNextPage={Boolean(unitsQuery.data?.nextCursor)}
        isLoading={unitsQuery.isFetching}
        onPreviousPage={() => {
          const previousCursor = cursorHistory[cursorHistory.length - 1]
          setCursorHistory((history) => history.slice(0, -1))
          setCursor(previousCursor ?? null)
        }}
        onNextPage={() => {
          const nextCursor = unitsQuery.data?.nextCursor
          if (!nextCursor) return
          setCursorHistory((history) => [...history, cursor])
          setCursor(nextCursor)
        }}
      />

      {isCreateModalOpen && (
        <CompanyUnitFormModal
          isOpen
          isSubmitting={createUnit.isPending}
          errorMessage={
            createUnit.error ? getErrorMessage(createUnit.error) : undefined
          }
          onClose={closeCreateModal}
          onSubmit={handleCreate}
        />
      )}
    </section>
  )
}
