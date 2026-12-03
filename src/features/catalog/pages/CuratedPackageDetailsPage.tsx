import { useState } from 'react'
import { ArrowRight, Pencil, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import Modal from '@/components/ui/Modal'
import PackageFormModal from '@/features/catalog/components/PackageFormModal'
import {
  useDeletePackage,
  usePackage,
  useUpdatePackage,
} from '@/features/catalog/hooks/useCatalogResources'
import type {
  ConditionGrade,
  PackageInput,
} from '@/features/catalog/types'
import { ApiError } from '@/shared/api/client'

const conditionLabels: Record<ConditionGrade, string> = {
  EXCELLENT: 'ممتاز',
  GOOD: 'جيد',
  FAIR: 'مقبول',
  DAMAGED: 'متضرر',
}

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

export default function CuratedPackageDetailsPage() {
  const { packageId } = useParams<{ packageId: string }>()
  const navigate = useNavigate()
  const packageQuery = usePackage(packageId ?? '')
  const updatePackage = useUpdatePackage()
  const deletePackage = useDeletePackage()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const item = packageQuery.data

  const closeEditModal = () => {
    if (updatePackage.isPending) return

    setIsEditOpen(false)
    updatePackage.reset()
  }

  const closeDeleteModal = () => {
    if (deletePackage.isPending) return

    setIsDeleteOpen(false)
    deletePackage.reset()
  }

  const handleDelete = () => {
    if (!packageId) return

    deletePackage.mutate(packageId, {
      onSuccess: () => {
        setIsDeleteOpen(false)
        navigate('/catalog/curated-packages', { replace: true })
      },
    })
  }

  const handleUpdate = (input: PackageInput) => {
    if (!packageId) return

    updatePackage.mutate(
      { packageId, input },
      {
        onSuccess: () => {
          setIsEditOpen(false)
          updatePackage.reset()
          setNotice('تم تحديث الباقة بنجاح.')
        },
      },
    )
  }

  return (
    <section className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/catalog/curated-packages')}
        className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
      >
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى الباقات
      </button>

      {packageQuery.isLoading && (
        <p
          role="status"
          className="rounded-xl border border-border bg-surface px-4 py-10 text-center text-text-secondary"
        >
          جارٍ تحميل تفاصيل الباقة...
        </p>
      )}

      {packageQuery.isError && (
        <div
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {getErrorMessage(packageQuery.error)}
          <button
            type="button"
            onClick={() => void packageQuery.refetch()}
            className="ms-3 font-semibold underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-border bg-surface px-4 py-3 text-sm text-text-secondary"
        >
          {notice}
        </div>
      )}

      {item && (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm text-text-secondary">باقة منسقة</p>
              <h1 className="mt-1">{item.name}</h1>
              {item.description && (
                <p className="mt-2 text-text-secondary">{item.description}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  updatePackage.reset()
                  setIsEditOpen(true)
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <Pencil size={17} aria-hidden="true" />
                تعديل الباقة
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePackage.reset()
                  setIsDeleteOpen(true)
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-danger/40 px-4 py-2.5 font-semibold text-danger transition hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                <Trash2 size={17} aria-hidden="true" />
                حذف الباقة
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm text-text-secondary">دعم الفني</p>
              <p className="mt-2 font-semibold text-text-primary">
                {item.supportsTechnician ? 'متاح' : 'غير متاح'}
              </p>
              {item.supportsTechnician && item.technicianFee && (
                <p className="mt-1 text-sm text-text-secondary">
                  أجرة الفني: <span dir="ltr">{item.technicianFee} SYP</span>
                </p>
              )}
            </article>
            <article className="rounded-xl border border-border bg-surface p-5">
              <p className="text-sm text-text-secondary">نوع الباقة</p>
              <p className="mt-2 font-semibold text-text-primary">
                {item.packageType}
              </p>
            </article>
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                عناصر الباقة
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                {item.items.length} عناصر
              </p>
            </div>

            <p className="rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-text-secondary">
              تفاصيل الباقة تتضمن معرّف المتغير فقط؛ لا تتوفر أسماء المتغيرات أو
              المنتجات المرتبطة بها في الاستجابة الحالية.
            </p>

            <div className="space-y-4">
              {item.items.map((packageItem, index) => (
                <article
                  key={packageItem.id ?? `${packageItem.variantId}-${index}`}
                  className="space-y-4 rounded-xl border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm text-text-secondary">
                        معرّف المتغير
                      </p>
                      <p
                        dir="ltr"
                        className="mt-1 break-all text-start font-mono text-sm text-text-primary"
                      >
                        {packageItem.variantId}
                      </p>
                    </div>
                    <span className="rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-text-primary">
                      الكمية: {packageItem.quantity}
                    </span>
                  </div>

                  {packageItem.minimumCondition && (
                    <div>
                      <p className="text-sm text-text-secondary">
                        أقل حالة مقبولة
                      </p>
                      <p className="mt-1 font-medium text-text-primary">
                        {conditionLabels[packageItem.minimumCondition]}
                      </p>
                    </div>
                  )}

                  {packageItem.specifications &&
                    Object.keys(packageItem.specifications).length > 0 && (
                      <div>
                        <p className="mb-2 text-sm text-text-secondary">
                          المواصفات
                        </p>
                        <pre
                          dir="ltr"
                          className="overflow-x-auto rounded-lg bg-surface-muted p-3 text-left text-xs text-text-primary"
                        >
                          {JSON.stringify(
                            packageItem.specifications,
                            null,
                            2,
                          )}
                        </pre>
                      </div>
                    )}
                </article>
              ))}
            </div>
          </div>
        </>
      )}

      <PackageFormModal
        isOpen={isEditOpen}
        initialValues={
          item
            ? {
                name: item.name,
                description: item.description,
                supportsTechnician: item.supportsTechnician,
                technicianFee: item.technicianFee,
                items: item.items.map(
                  ({ variantId, quantity, minimumCondition, specifications }) => ({
                    variantId,
                    quantity,
                    minimumCondition,
                    specifications,
                  }),
                ),
              }
            : undefined
        }
        isSubmitting={updatePackage.isPending}
        errorMessage={
          updatePackage.error
            ? getErrorMessage(updatePackage.error)
            : undefined
        }
        onClose={closeEditModal}
        onSubmit={handleUpdate}
      />

      <Modal
        isOpen={isDeleteOpen}
        title="تأكيد حذف الباقة"
        onClose={closeDeleteModal}
      >
        <div className="space-y-5">
          <p className="text-text-secondary">
            هل تريد حذف{' '}
            <span className="font-semibold text-text-primary">{item?.name}</span>؟
            سيُحذف من البيانات التجريبية المحلية فقط، ولن يؤثر ذلك على الخادم.
          </p>

          {deletePackage.error && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {getErrorMessage(deletePackage.error)}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={deletePackage.isPending}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deletePackage.isPending}
              className="rounded-lg bg-danger px-4 py-2.5 font-semibold text-white transition hover:bg-danger/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deletePackage.isPending
                ? 'جارٍ الحذف...'
                : 'حذف من البيانات التجريبية'}
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
