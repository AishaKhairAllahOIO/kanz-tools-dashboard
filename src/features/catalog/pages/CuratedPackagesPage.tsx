import { useCallback, useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { DataTableColumn } from '@/components/ui/DataTable'
import DataTable from '@/components/ui/DataTable'
import PackageFormModal from '@/features/catalog/components/PackageFormModal'
import {
  useCreatePackage,
  usePackages,
} from '@/features/catalog/hooks/useCatalogResources'
import type {
  CuratedPackage,
  PackageInput,
} from '@/features/catalog/types'
import { ApiError } from '@/shared/api/client'

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.'
    if (error.status === 403) return 'ليس لديك صلاحية لإدارة الباقات.'
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. حاول مجددًا بعد قليل.'
    }
    return error.message
  }

  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

export default function CuratedPackagesPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const packagesQuery = usePackages()
  const createPackage = useCreatePackage()

  const packages = packagesQuery.data ?? []
  const searchTerm = search.trim().toLocaleLowerCase()
  const filteredPackages = packages.filter((item) =>
    [item.name, item.description]
      .join(' ')
      .toLocaleLowerCase()
      .includes(searchTerm),
  )

  const closeForm = useCallback(() => {
    setIsFormOpen(false)
    createPackage.reset()
  // createPackage.reset is stable (TanStack Query mutation object identity is stable)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createPackage.reset])

  const openCreateForm = useCallback(() => {
    setNotice('')
    createPackage.reset()
    setIsFormOpen(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createPackage.reset])

  const handleSubmit = useCallback((input: PackageInput) => {
    createPackage.mutate(input, {
      onSuccess: () => {
        setIsFormOpen(false)
        createPackage.reset()
        setNotice('تمت إضافة الباقة بنجاح.')
      },
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [createPackage.mutate, createPackage.reset])

  const handleRowClick = useCallback((item: CuratedPackage) => {
    navigate(`/catalog/curated-packages/${item.id}`)
  }, [navigate])

  const getRowLabel = useCallback((item: CuratedPackage) => `عرض تفاصيل ${item.name}`, [])

  const getPackageRowKey = useCallback((item: CuratedPackage) => item.id, [])

  const columns: DataTableColumn<CuratedPackage>[] = useMemo(() => [
    {
      key: 'name',
      header: 'اسم الباقة',
      render: (item) => <span className="font-medium">{item.name}</span>,
    },
    {
      key: 'items',
      header: 'الوحدات',
      render: (item) => (
        <span className="text-text-secondary">{item.items.length}</span>
      ),
    },
    {
      key: 'technician',
      header: 'دعم الفني',
      render: (item) => (
        <span className="text-text-secondary">
          {item.supportsTechnician ? 'متاح' : 'غير متاح'}
        </span>
      ),
    },
    {
      key: 'fee',
      header: 'أجرة الفني',
      render: (item) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {item.supportsTechnician && item.technicianFee
            ? `${item.technicianFee} SYP`
            : '—'}
        </span>
      ),
    },
  // navigate is stable (React Router guarantees identity across renders)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [])

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>الباقات المختارة</h1>
          <p className="mt-1 text-text-secondary">
            إدارة الباقات المنسقة ومكوناتها
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة باقة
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

      {packagesQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(packagesQuery.error)}
          <button
            type="button"
            onClick={() => void packagesQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      <div className="relative max-w-md">
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-3 my-auto text-text-muted"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="ابحث باسم الباقة أو وصفها..."
          aria-label="البحث في الباقات"
          className="w-full rounded-lg border border-border bg-surface py-2.5 pe-4 ps-10 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <DataTable
        columns={columns}
        rows={filteredPackages}
        getRowKey={getPackageRowKey}
        isLoading={packagesQuery.isLoading}
        onRowClick={handleRowClick}
        getRowLabel={getRowLabel}
        emptyMessage={
          searchTerm
            ? 'لا توجد باقات تطابق البحث.'
            : 'لا توجد باقات لعرضها.'
        }
      />

      {isFormOpen && (
        <PackageFormModal
          isOpen={isFormOpen}
          isSubmitting={createPackage.isPending}
          errorMessage={
            createPackage.error
              ? getErrorMessage(createPackage.error)
              : undefined
          }
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}
    </section>
  )
}
