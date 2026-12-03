import { useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { DataTableColumn } from '@/components/ui/DataTable'
import DataTable from '@/components/ui/DataTable'
import CategoryFormModal from '@/features/catalog/components/CategoryFormModal'
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
} from '@/features/catalog/hooks/useCategories'
import type { Category, CategoryInput } from '@/features/catalog/types'
import Modal from '@/components/ui/Modal'
import { ApiError } from '@/shared/api/client'

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.'
    if (error.status === 403) return 'ليس لديك صلاحية لإدارة التصنيفات.'
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. حاول مجددًا بعد قليل.'
    }
    return error.message
  }

  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

export default function CategoriesPage() {
  const categoriesQuery = useCategories()
  const createCategory = useCreateCategory()
  const updateCategory = useUpdateCategory()
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [categoryToDeactivate, setCategoryToDeactivate] =
    useState<Category | null>(null)
  const [notice, setNotice] = useState('')

  const categories = categoriesQuery.data ?? []
  const searchTerm = search.trim().toLocaleLowerCase()
  const filteredCategories = categories.filter((category) =>
    [category.name, category.slug, category.description ?? '']
      .join(' ')
      .toLocaleLowerCase()
      .includes(searchTerm),
  )

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingCategory(null)
    createCategory.reset()
    updateCategory.reset()
  }

  const openCreateModal = () => {
    createCategory.reset()
    updateCategory.reset()
    setNotice('')
    setEditingCategory(null)
    setIsModalOpen(true)
  }

  const openEditModal = (category: Category) => {
    createCategory.reset()
    updateCategory.reset()
    setNotice('')
    setEditingCategory(category)
    setIsModalOpen(true)
  }

  const openDeactivateModal = (category: Category) => {
    updateCategory.reset()
    setNotice('')
    setCategoryToDeactivate(category)
  }

  const closeDeactivateModal = () => {
    if (updateCategory.isPending) return

    setCategoryToDeactivate(null)
    updateCategory.reset()
  }

  const handleSubmit = (input: CategoryInput) => {
    const onSuccess = () => {
      closeModal()
      setNotice(editingCategory ? 'تم تحديث التصنيف بنجاح.' : 'تمت إضافة التصنيف بنجاح.')
    }

    if (editingCategory) {
      updateCategory.mutate(
        { categoryId: editingCategory.id, input },
        { onSuccess },
      )
      return
    }

    createCategory.mutate(input, { onSuccess })
  }

  const handleDeactivate = () => {
    if (!categoryToDeactivate) return

    const category = categoryToDeactivate
    updateCategory.mutate(
      {
        categoryId: category.id,
        input: {
          name: category.name,
          slug: category.slug,
          description: category.description ?? undefined,
          isActive: false,
        },
      },
      {
        onSuccess: () => {
          setCategoryToDeactivate(null)
          updateCategory.reset()
          setNotice('تم تعطيل التصنيف بنجاح.')
        },
      },
    )
  }

  const columns: DataTableColumn<Category>[] = [
    {
      key: 'name',
      header: 'اسم التصنيف',
      render: (category) => <span className="font-medium">{category.name}</span>,
    },
    {
      key: 'slug',
      header: 'المعرف النصي',
      render: (category) => (
        <span dir="ltr" className="inline-block text-text-secondary">
          {category.slug}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'الوصف',
      render: (category) => (
        <span className="text-text-secondary">
          {category.description || '—'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (category) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
            category.isActive
              ? 'bg-success-soft text-success'
              : 'bg-surface-muted text-text-secondary'
          }`}
        >
          {category.isActive ? 'نشط' : 'غير نشط'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'whitespace-nowrap',
      render: (category) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditModal(category)}
            aria-label={`تعديل ${category.name}`}
            title="تعديل"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Pencil size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => openDeactivateModal(category)}
            aria-label={`تعطيل ${category.name}`}
            title="تعطيل التصنيف"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ]

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>التصنيفات</h1>
          <p className="mt-1 text-text-secondary">
            إدارة تصنيفات المنتجات في الكتالوج
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة تصنيف
        </button>
      </div>

      <div
        role="status"
        className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-text-secondary"
      >
        وضع تجريبي: بيانات التصنيفات محلية، ولن تُحفظ في الخادم أو بعد إعادة تحميل الصفحة.
      </div>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {categoriesQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(categoriesQuery.error)}
          <button
            type="button"
            onClick={() => void categoriesQuery.refetch()}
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
          placeholder="ابحث بالاسم أو المعرف النصي..."
          aria-label="البحث في التصنيفات"
          className="w-full rounded-lg border border-border bg-surface py-2.5 pe-4 ps-10 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <DataTable
        columns={columns}
        rows={filteredCategories}
        getRowKey={(category) => category.id}
        isLoading={categoriesQuery.isLoading}
        emptyMessage={
          searchTerm
            ? 'لا توجد تصنيفات تطابق البحث.'
            : 'لا توجد تصنيفات لعرضها.'
        }
      />

      <CategoryFormModal
        isOpen={isModalOpen}
        category={editingCategory}
        isSubmitting={createCategory.isPending || updateCategory.isPending}
        errorMessage={
          createCategory.error
            ? getErrorMessage(createCategory.error)
            : updateCategory.error
              ? getErrorMessage(updateCategory.error)
              : undefined
        }
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <Modal
        isOpen={Boolean(categoryToDeactivate)}
        title="تأكيد تعطيل التصنيف"
        onClose={closeDeactivateModal}
      >
        <div className="space-y-5">
          <p className="text-text-secondary">
            سيتم تعطيل التصنيف{' '}
            <span className="font-semibold text-text-primary">
              {categoryToDeactivate?.name}
            </span>
            . سيبقى محفوظًا، ويمكن إعادة تفعيله لاحقًا.
          </p>

          {updateCategory.error && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {getErrorMessage(updateCategory.error)}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={closeDeactivateModal}
              disabled={updateCategory.isPending}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDeactivate}
              disabled={updateCategory.isPending}
              className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              {updateCategory.isPending ? 'جارٍ التعطيل...' : 'تعطيل التصنيف'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
