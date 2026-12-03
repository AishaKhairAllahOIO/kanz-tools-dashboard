import { useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import type { DataTableColumn } from '@/components/ui/DataTable'
import DataTable from '@/components/ui/DataTable'
import Modal from '@/components/ui/Modal'
import ProductFormModal from '@/features/catalog/components/ProductFormModal'
import { useCategories } from '@/features/catalog/hooks/useCategories'
import {
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from '@/features/catalog/hooks/useCatalogResources'
import type { Product, ProductInput } from '@/features/catalog/types'
import { ApiError } from '@/shared/api/client'

const perPage = 20

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.'
    if (error.status === 403) return 'ليس لديك صلاحية لإدارة المنتجات.'
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. حاول مجددًا بعد قليل.'
    }
    return error.message
  }

  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

export default function ProductsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [notice, setNotice] = useState('')
  const productsQuery = useProducts(page, perPage)
  const categoriesQuery = useCategories()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const deleteProduct = useDeleteProduct()

  const products = productsQuery.data?.data ?? []
  const categories = categoriesQuery.data ?? []
  const searchTerm = search.trim().toLocaleLowerCase()
  const filteredProducts = products.filter((product) => {
    const categoryName =
      categories.find((category) => category.id === product.categoryId)?.name ??
      ''

    return [product.name, product.description ?? '', categoryName]
      .join(' ')
      .toLocaleLowerCase()
      .includes(searchTerm)
  })

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingProduct(null)
    createProduct.reset()
    updateProduct.reset()
  }

  const openCreateModal = () => {
    createProduct.reset()
    updateProduct.reset()
    setNotice('')
    setEditingProduct(null)
    setIsModalOpen(true)
  }

  const openEditModal = (product: Product) => {
    createProduct.reset()
    updateProduct.reset()
    setNotice('')
    setEditingProduct(product)
    setIsModalOpen(true)
  }

  const openDeleteModal = (product: Product) => {
    deleteProduct.reset()
    setNotice('')
    setProductToDelete(product)
  }

  const closeDeleteModal = () => {
    if (deleteProduct.isPending) return

    setProductToDelete(null)
    deleteProduct.reset()
  }

  const handleDelete = () => {
    if (!productToDelete) return

    deleteProduct.mutate(productToDelete.id, {
      onSuccess: () => {
        setProductToDelete(null)
        deleteProduct.reset()
        setNotice('تم حذف المنتج من البيانات التجريبية.')
      },
    })
  }

  const handleSubmit = (input: ProductInput) => {
    const onSuccess = () => {
      closeModal()
      setNotice(
        editingProduct ? 'تم تحديث المنتج بنجاح.' : 'تمت إضافة المنتج بنجاح.',
      )
    }

    if (editingProduct) {
      updateProduct.mutate(
        { productId: editingProduct.id, input },
        { onSuccess },
      )
      return
    }

    createProduct.mutate(input, { onSuccess })
  }

  const columns: DataTableColumn<Product>[] = [
    {
      key: 'name',
      header: 'اسم المنتج',
      render: (product) => <span className="font-medium">{product.name}</span>,
    },
    {
      key: 'category',
      header: 'التصنيف',
      render: (product) => (
        <span className="text-text-secondary">
          {categories.find((category) => category.id === product.categoryId)
            ?.name ?? 'تصنيف غير معروف'}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'الوصف',
      render: (product) => (
        <span className="text-text-secondary">
          {product.description || '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'whitespace-nowrap',
      render: (product) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEditModal(product)}
            aria-label={`تعديل ${product.name}`}
            title="تعديل"
            className="rounded-lg p-2 text-text-secondary transition hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Pencil size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => openDeleteModal(product)}
            aria-label={`حذف ${product.name}`}
            title="حذف من البيانات التجريبية"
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
          <h1>المنتجات</h1>
          <p className="mt-1 text-text-secondary">
            إدارة منتجات الكتالوج وربطها بالتصنيفات
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          disabled={
            categoriesQuery.isLoading ||
            categoriesQuery.isError ||
            !categories.some((category) => category.isActive)
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus size={18} aria-hidden="true" />
          إضافة منتج
        </button>
      </div>

      <div
        role="status"
        className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-text-secondary"
      >
        وضع تجريبي: بيانات المنتجات محلية، ولن تُحفظ في الخادم أو بعد إعادة تحميل الصفحة.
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
          تعذّر تحميل التصنيفات اللازمة للمنتجات.
        </div>
      )}

      {productsQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(productsQuery.error)}
          <button
            type="button"
            onClick={() => void productsQuery.refetch()}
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
          placeholder="ابحث باسم المنتج أو التصنيف..."
          aria-label="البحث في المنتجات"
          className="w-full rounded-lg border border-border bg-surface py-2.5 pe-4 ps-10 text-text-primary outline-none transition placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      <DataTable
        columns={columns}
        rows={filteredProducts}
        getRowKey={(product) => product.id}
        isLoading={productsQuery.isLoading}
        emptyMessage={
          searchTerm
            ? 'لا توجد منتجات تطابق البحث في هذه الصفحة.'
            : 'لا توجد منتجات لعرضها.'
        }
      />

      {productsQuery.data?.meta && productsQuery.data.meta.lastPage > 1 && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-text-secondary">
            الصفحة {productsQuery.data.meta.page} من{' '}
            {productsQuery.data.meta.lastPage} (
            {productsQuery.data.meta.total} منتج)
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage - 1)}
              disabled={page <= 1 || productsQuery.isFetching}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              السابق
            </button>
            <button
              type="button"
              onClick={() => setPage((currentPage) => currentPage + 1)}
              disabled={
                page >= productsQuery.data.meta.lastPage ||
                productsQuery.isFetching
              }
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        </div>
      )}

      <ProductFormModal
        isOpen={isModalOpen}
        product={editingProduct}
        categories={categories}
        isSubmitting={createProduct.isPending || updateProduct.isPending}
        errorMessage={
          createProduct.error
            ? getErrorMessage(createProduct.error)
            : updateProduct.error
              ? getErrorMessage(updateProduct.error)
              : undefined
        }
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <Modal
        isOpen={Boolean(productToDelete)}
        title="تأكيد حذف المنتج"
        onClose={closeDeleteModal}
      >
        <div className="space-y-5">
          <p className="text-text-secondary">
            هل تريد حذف{' '}
            <span className="font-semibold text-text-primary">
              {productToDelete?.name}
            </span>
            ؟ سيُحذف من البيانات التجريبية المحلية فقط، ولن يؤثر ذلك على الخادم.
          </p>

          {deleteProduct.error && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {getErrorMessage(deleteProduct.error)}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={deleteProduct.isPending}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleteProduct.isPending}
              className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteProduct.isPending ? 'جارٍ الحذف...' : 'حذف من البيانات التجريبية'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
