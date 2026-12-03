import { useMemo, useState } from 'react'
import { ArrowRight, Pencil, Trash2 } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import PackageFormModal from '@/features/catalog/components/PackageFormModal'
import {
  usePackage,
  useUpdatePackage,
} from '@/features/catalog/hooks/useCatalogResources'
import type { PackageInput } from '@/features/catalog/types'
import { useAvailablePackageUnits } from '@/features/marketplace/hooks/usePhysicalUnits'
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

export default function CuratedPackageDetailsPage() {
  const { packageId } = useParams<{ packageId: string }>()
  const navigate = useNavigate()
  const packageQuery = usePackage(packageId ?? '')
  const updatePackage = useUpdatePackage()
  const packageUnitsQuery = useAvailablePackageUnits(Boolean(packageQuery.data))
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const item = packageQuery.data
  const packageUnitsById = useMemo(
    () => new Map(packageUnitsQuery.data?.map((unit) => [unit.id, unit])),
    [packageUnitsQuery.data],
  )

  const closeEditModal = () => {
    if (updatePackage.isPending) return

    setIsEditOpen(false)
    updatePackage.reset()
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

  if (packageQuery.isLoading) {
    return <LoadingSpinner label="جارٍ تحميل تفاصيل الباقة..." fullPage />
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
                disabled
                title="الحذف غير متاح حتى يوفر الخادم نقطة النهاية"
                aria-label="حذف الباقة غير متاح حاليًا"
                className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 font-semibold text-text-muted opacity-60"
              >
                <Trash2 size={17} aria-hidden="true" />
                حذف الباقة (قريبًا)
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
                وحدات الباقة
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                {item.items.length} وحدات
              </p>
            </div>

            <div className="space-y-4">
              {packageUnitsQuery.isError && (
                <p role="alert" className="text-sm text-danger">
                  تعذّر تحميل تفاصيل الوحدات؛ حاول تحديث الصفحة.
                </p>
              )}
              {item.items.map((packageItem, index) => {
                const unit = packageUnitsById.get(packageItem.unitId)
                const unitName =
                  unit?.title?.trim() ||
                  [unit?.product?.name, unit?.variant?.name]
                    .filter(Boolean)
                    .join(' — ') ||
                  'وحدة محفوظة ضمن هذه الباقة'

                return (
                  <article
                    key={packageItem.id ?? `${packageItem.unitId}-${index}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5"
                  >
                    <p className="font-medium text-text-primary">{unitName}</p>
                    {unit?.rentalPrice && (
                      <p
                        dir="ltr"
                        className="shrink-0 font-semibold text-text-secondary"
                      >
                        {unit.rentalPrice} SYP
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </div>
        </>
      )}

      {isEditOpen && (
        <PackageFormModal
          isOpen={isEditOpen}
          initialValues={
            item
              ? {
                  name: item.name,
                  description: item.description,
                  items: item.items.map((packageItem) => ({
                    variantId: packageItem.variantId,
                    quantity: packageItem.quantity,
                  })),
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
      )}

    </section>
  )
}
