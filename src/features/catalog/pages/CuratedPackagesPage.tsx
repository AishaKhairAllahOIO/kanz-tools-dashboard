import { useState } from 'react'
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

const perPage = 20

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
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const packagesQuery = usePackages(page, perPage)
  const createPackage = useCreatePackage()

  const packages = packagesQuery.data?.data ?? []
  const searchTerm = search.trim().toLocaleLowerCase()
  const filteredPackages = packages.filter((item) =>
    [item.name, item.description]
      .join(' ')
      .toLocaleLowerCase()
      .includes(searchTerm),
  )

  const closeForm = () => {
    setIsFormOpen(false)
    createPackage.reset()
  }

  const openCreateForm = () => {
    setNotice('')
    createPackage.reset()
    setIsFormOpen(true)
  }

  const handleSubmit = (input: PackageInput) => {
    createPackage.mutate(input, {
      onSuccess: () => {
        closeForm()
        setNotice('تمت إضافة الباقة بنجاح.')
      },
    })
  }

  const columns: DataTableColumn<CuratedPackage>[] = [
    {
      key: 'name',
      header: 'اسم الباقة',
      render: (item) => <span className="font-medium">{item.name}</span>,
    },
    {
      key: 'items',
      header: 'العناصر',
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
  ]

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

      <div
        role="status"
        className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-text-secondary"
      >
        وضع تجريبي: بيانات الباقات محلية، ولن تُحفظ في الخادم أو بعد إعادة تحميل الصفحة.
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
        getRowKey={(item) => item.id}
        isLoading={packagesQuery.isLoading}
        onRowClick={(item) =>
          navigate(`/catalog/curated-packages/${item.id}`)
        }
        getRowLabel={(item) => `عرض تفاصيل ${item.name}`}
        emptyMessage={
          searchTerm
            ? 'لا توجد باقات تطابق البحث في هذه الصفحة.'
            : 'لا توجد باقات لعرضها.'
        }
      />

      {packagesQuery.data?.meta && packagesQuery.data.meta.lastPage > 1 && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            الصفحة {packagesQuery.data.meta.page} من{' '}
            {packagesQuery.data.meta.lastPage} (
            {packagesQuery.data.meta.total} باقة)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage - 1)}
              disabled={page <= 1 || packagesQuery.isFetching}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              السابق
            </button>
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage + 1)}
              disabled={
                page >= packagesQuery.data.meta.lastPage ||
                packagesQuery.isFetching
              }
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        </div>
      )}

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
    </section>
  )
}
