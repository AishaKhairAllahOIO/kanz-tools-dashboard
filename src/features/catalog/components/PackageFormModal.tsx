import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type {
  ConditionGrade,
  PackageInput,
} from '@/features/catalog/types'

const conditionGrades = ['EXCELLENT', 'GOOD', 'FAIR', 'DAMAGED'] as const
const moneyPattern = /^[0-9]+(?:\.[0-9]{1,2})?$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const specificationsSchema = z.string().transform((value, context) => {
  if (!value.trim()) return undefined

  let parsed: unknown
  try {
    parsed = JSON.parse(value)
  } catch {
    context.addIssue({
      code: 'custom',
      message: 'أدخل مواصفات بصيغة JSON صحيحة.',
    })
    return z.NEVER
  }

  if (!isRecord(parsed)) {
    context.addIssue({
      code: 'custom',
      message: 'يجب أن تكون المواصفات كائن JSON.',
    })
    return z.NEVER
  }

  return parsed
})

const packageFormSchema = z
  .object({
    name: z.string().trim().min(1, 'أدخل اسم الباقة').max(150, 'الاسم طويل جدًا'),
    description: z.string().max(2000, 'الوصف طويل جدًا'),
    supportsTechnician: z.boolean(),
    technicianFee: z
      .string()
      .trim()
      .refine(
        (value) => !value || moneyPattern.test(value),
        'أدخل المبلغ بصيغة صحيحة، مثل 25000.00',
      ),
    items: z
      .array(
        z.object({
          variantId: z.string().uuid('أدخل UUID صحيحًا للمتغير'),
          quantity: z.coerce
            .number()
            .int('أدخل عددًا صحيحًا')
            .min(1, 'الكمية يجب أن تكون 1 على الأقل'),
          minimumCondition: z
            .enum(conditionGrades)
            .or(z.literal(''))
            .transform((value) =>
              value ? (value as ConditionGrade) : undefined,
            ),
          specifications: specificationsSchema,
        }),
      )
      .min(1, 'أضف عنصرًا واحدًا على الأقل')
      .max(50, 'يمكن إضافة 50 عنصرًا كحد أقصى'),
  })
  .transform((values): PackageInput => ({
    name: values.name,
    description: values.description.trim() || undefined,
    supportsTechnician: values.supportsTechnician,
    technicianFee: values.supportsTechnician
      ? values.technicianFee || undefined
      : undefined,
    items: values.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
      minimumCondition: item.minimumCondition,
      specifications: item.specifications,
    })),
  }))

type PackageFormValues = z.input<typeof packageFormSchema>

interface PackageFormModalProps {
  isOpen: boolean
  initialValues?: PackageInput
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (input: PackageInput) => void
}

const emptyValues: PackageFormValues = {
  name: '',
  description: '',
  supportsTechnician: false,
  technicianFee: '',
  items: [
    {
      variantId: '',
      quantity: 1,
      minimumCondition: '',
      specifications: '',
    },
  ],
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function PackageFormModal({
  isOpen,
  initialValues,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: PackageFormModalProps) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PackageFormValues, undefined, PackageInput>({
    resolver: zodResolver(packageFormSchema),
    defaultValues: emptyValues,
  })
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })
  const supportsTechnician = useWatch({
    control,
    name: 'supportsTechnician',
  })

  useEffect(() => {
    if (!isOpen) return

    reset(
      initialValues
        ? {
            name: initialValues.name,
            description: initialValues.description ?? '',
            supportsTechnician: initialValues.supportsTechnician ?? false,
            technicianFee: initialValues.technicianFee ?? '',
            items: initialValues.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              minimumCondition: item.minimumCondition ?? '',
              specifications: item.specifications
                ? JSON.stringify(item.specifications, null, 2)
                : '',
            })),
          }
        : emptyValues,
    )
  }, [initialValues, isOpen, reset])

  return (
    <Modal
      isOpen={isOpen}
      title={initialValues ? 'تعديل الباقة' : 'إضافة باقة'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="package-name"
            className="mb-2 block font-medium text-text-primary"
          >
            اسم الباقة
          </label>
          <input
            id="package-name"
            autoFocus
            maxLength={150}
            aria-invalid={Boolean(errors.name)}
            className={fieldClassName}
            {...register('name')}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-danger">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="package-description"
            className="mb-2 block font-medium text-text-primary"
          >
            الوصف
          </label>
          <textarea
            id="package-description"
            rows={2}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            className={fieldClassName}
            {...register('description')}
          />
          {errors.description && (
            <p className="mt-1.5 text-xs text-danger">
              {errors.description.message}
            </p>
          )}
        </div>

        <label className="flex items-center gap-3 text-text-primary">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            {...register('supportsTechnician')}
          />
          تتضمن الباقة دعمًا من فني
        </label>

        {supportsTechnician && (
          <div>
            <label
              htmlFor="package-technician-fee"
              className="mb-2 block font-medium text-text-primary"
            >
              أجرة الفني (SYP)
            </label>
            <input
              id="package-technician-fee"
              inputMode="decimal"
              dir="ltr"
              placeholder="25000.00"
              aria-invalid={Boolean(errors.technicianFee)}
              className={fieldClassName}
              {...register('technicianFee')}
            />
            {errors.technicianFee && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.technicianFee.message}
              </p>
            )}
          </div>
        )}

        <fieldset className="space-y-4">
          <legend className="mb-3 font-semibold text-text-primary">
            عناصر الباقة
          </legend>
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="space-y-4 rounded-xl border border-border p-4"
            >
              <div>
                <label
                  htmlFor={`package-item-variant-${index}`}
                  className="mb-2 block text-sm font-medium text-text-primary"
                >
                  معرّف المتغير (UUID)
                </label>
                <p className="mb-2 text-xs text-text-secondary">
                  أدخل معرّف متغير موجود؛ لا توفر الواجهة الحالية قائمة
                  لاختيار المتغيرات.
                </p>
                <input
                  id={`package-item-variant-${index}`}
                  dir="ltr"
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  aria-invalid={Boolean(errors.items?.[index]?.variantId)}
                  className={`${fieldClassName} text-left`}
                  {...register(`items.${index}.variantId`)}
                />
                {errors.items?.[index]?.variantId && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.items[index]?.variantId?.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`package-item-quantity-${index}`}
                    className="mb-2 block text-sm font-medium text-text-primary"
                  >
                    الكمية
                  </label>
                  <input
                    id={`package-item-quantity-${index}`}
                    type="number"
                    min={1}
                    step={1}
                    aria-invalid={Boolean(errors.items?.[index]?.quantity)}
                    className={fieldClassName}
                    {...register(`items.${index}.quantity`)}
                  />
                  {errors.items?.[index]?.quantity && (
                    <p className="mt-1.5 text-xs text-danger">
                      {errors.items[index]?.quantity?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`package-item-condition-${index}`}
                    className="mb-2 block text-sm font-medium text-text-primary"
                  >
                    أقل حالة مقبولة
                  </label>
                  <select
                    id={`package-item-condition-${index}`}
                    className={fieldClassName}
                    {...register(`items.${index}.minimumCondition`)}
                  >
                    <option value="">بدون حد أدنى</option>
                    <option value="EXCELLENT">ممتاز</option>
                    <option value="GOOD">جيد</option>
                    <option value="FAIR">مقبول</option>
                    <option value="DAMAGED">متضرر</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`package-item-specifications-${index}`}
                  className="mb-2 block text-sm font-medium text-text-primary"
                >
                  المواصفات (JSON اختياري)
                </label>
                <textarea
                  id={`package-item-specifications-${index}`}
                  rows={3}
                  dir="ltr"
                  placeholder={'{\n  "color": "black"\n}'}
                  aria-invalid={Boolean(
                    errors.items?.[index]?.specifications,
                  )}
                  className={`${fieldClassName} text-left`}
                  {...register(`items.${index}.specifications`)}
                />
                {errors.items?.[index]?.specifications && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.items[index]?.specifications?.message}
                  </p>
                )}
              </div>

              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="text-sm font-medium text-danger underline underline-offset-2"
                >
                  إزالة العنصر
                </button>
              )}
            </div>
          ))}
          {errors.items?.message && (
            <p className="text-xs text-danger">{errors.items.message}</p>
          )}
          {fields.length < 50 && (
            <button
              type="button"
              onClick={() =>
                append({
                  variantId: '',
                  quantity: 1,
                  minimumCondition: '',
                  specifications: '',
                })
              }
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted"
            >
              إضافة عنصر
            </button>
          )}
        </fieldset>

        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {errorMessage}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'جارٍ الحفظ...'
              : initialValues
                ? 'حفظ التعديلات'
                : 'إضافة الباقة'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
