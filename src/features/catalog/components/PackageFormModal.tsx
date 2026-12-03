import { useEffect, useMemo, useState } from 'react'
import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
} from '@headlessui/react'
import { Check, ChevronDown, Plus, Search, Trash2 } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import type {
  PackageInput,
} from '@/features/catalog/types'
import { useAvailablePackageUnits } from '@/features/marketplace/hooks/usePhysicalUnits'
import type { CompanyUnit } from '@/features/marketplace/types'

const packageFormSchema = z
  .object({
    name: z.string().trim().min(1, 'أدخل اسم الباقة').max(150, 'الاسم طويل جدًا'),
    description: z.string().max(2000, 'الوصف طويل جدًا'),
    items: z
      .array(
        z.object({
          variantId: z.string().uuid('اختر نوعًا صالحًا'),
          quantity: z.number().int('أدخل عددًا صحيحًا').min(1, 'العدد يجب أن يكون 1 على الأقل'),
        }),
      )
      .min(1, 'أضف عنصرًا واحدًا على الأقل')
      .max(50, 'يمكن إضافة 50 نوعًا كحد أقصى')
      .superRefine((items, context) => {
        const selectedVariantIds = new Set<string>()
        items.forEach((item, index) => {
          if (item.variantId && selectedVariantIds.has(item.variantId)) {
            context.addIssue({
              code: 'custom',
              message: 'لا يمكن إضافة النوع نفسه أكثر من مرة.',
              path: [index, 'variantId'],
            })
          }
          if (item.variantId) selectedVariantIds.add(item.variantId)
        })
      }),
  })
  .transform((values): PackageInput => ({
    name: values.name,
    description: values.description.trim() || undefined,
    items: values.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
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
  items: [
    {
      variantId: '',
      quantity: 1,
    },
  ],
}

interface PackageVariantChoice {
  id: string
  name: string
}

function getPackageVariantName(unit: CompanyUnit): string {
  return (
    [unit.product?.name, unit.variant?.name].filter(Boolean).join(' — ') ||
    'نوع محفوظ ضمن باقة'
  )
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

interface PackageVariantSelectorProps {
  id: string
  value: string
  options: PackageVariantChoice[]
  excludedVariantIds: Set<string>
  invalid: boolean
  onChange: (variantId: string) => void
}

function PackageVariantSelector({
  id,
  value,
  options,
  excludedVariantIds,
  invalid,
  onChange,
}: PackageVariantSelectorProps) {
  const [query, setQuery] = useState('')
  const availableOptions = options.filter(
    (variant) =>
      variant.id === value || !excludedVariantIds.has(variant.id),
  )
  const filteredOptions = availableOptions.filter((unit) =>
    unit.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )

  return (
    <Combobox
      value={value}
      onChange={(variantId) => {
        onChange(variantId ?? '')
        setQuery('')
      }}
      onClose={() => setQuery('')}
      invalid={invalid}
    >
      <div className="relative">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-3 my-auto text-text-muted"
        />
        <ComboboxInput
          id={id}
          displayValue={(variantId: string) =>
            options.find((variant) => variant.id === variantId)?.name ?? ''
          }
          onChange={(event) => setQuery(event.target.value)}
          placeholder="ابحث عن نوع بالاسم..."
          aria-invalid={invalid}
          className={`${fieldClassName} py-3 ps-10 pe-10`}
        />
        <ComboboxButton
          aria-label="عرض الوحدات"
          className="absolute inset-y-0 end-2 flex items-center px-2 text-text-muted transition hover:text-text-primary"
        >
          <ChevronDown size={17} aria-hidden="true" />
        </ComboboxButton>
      </div>
      <ComboboxOptions
        anchor="bottom"
        portal
        className="z-[60] mt-1 max-h-64 w-[var(--input-width)] overflow-auto rounded-xl border border-border bg-surface p-1.5 shadow-xl [--anchor-gap:4px] empty:invisible"
      >
        {filteredOptions.length > 0 ? (
          filteredOptions.map((variant) => (
            <ComboboxOption
              key={variant.id}
              value={variant.id}
              className={({ focus, selected }) =>
                `flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition ${
                  focus ? 'bg-surface-muted' : ''
                } ${selected ? 'text-primary' : 'text-text-primary'}`
              }
            >
              {({ selected }) => (
                <>
                  <span className="min-w-0 truncate text-sm font-medium">
                    {variant.name}
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    {selected && (
                      <Check
                        size={16}
                        aria-hidden="true"
                        className="text-primary"
                      />
                    )}
                  </span>
                </>
              )}
            </ComboboxOption>
          ))
        ) : (
          <div className="px-3 py-4 text-center text-sm text-text-secondary">
            لا توجد وحدات مطابقة للبحث.
          </div>
        )}
      </ComboboxOptions>
    </Combobox>
  )
}

export default function PackageFormModal({
  isOpen,
  initialValues,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: PackageFormModalProps) {
  const unitsQuery = useAvailablePackageUnits(isOpen)
  const variantChoices = useMemo(() => {
    const choices = new Map<string, PackageVariantChoice>()
    for (const unit of unitsQuery.data ?? []) {
      choices.set(unit.variantId, {
        id: unit.variantId,
        name: getPackageVariantName(unit),
      })
    }

    for (const item of initialValues?.items ?? []) {
      if (choices.has(item.variantId)) continue
      choices.set(item.variantId, {
        id: item.variantId,
        name: 'نوع محفوظ ضمن هذه الباقة',
      })
    }

    return [...choices.values()]
  }, [initialValues, unitsQuery.data])
  const variantChoicesById = useMemo(
    () => new Map(variantChoices.map((variant) => [variant.id, variant])),
    [variantChoices],
  )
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
  const selectedVariantIds =
    useWatch({ control, name: 'items' })?.map((item) => item.variantId) ?? []
  const remainingVariantChoices = variantChoices.filter(
    (variant) => !selectedVariantIds.includes(variant.id),
  )
  const selectedItems = useWatch({ control, name: 'items' }) ?? []
  const selectedQuantity = selectedItems.reduce(
    (total, item) => total + (Number.isInteger(item.quantity) ? item.quantity : 0),
    0,
  )

  useEffect(() => {
    if (!isOpen) return

    reset(
      initialValues
        ? {
            name: initialValues.name,
            description: initialValues.description ?? '',
            items: initialValues.items.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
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

        <fieldset className="space-y-4">
          <legend className="flex w-full items-center justify-between gap-3 font-semibold text-text-primary">
            <span>مكونات الباقة</span>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              {selectedQuantity} وحدة
            </span>
          </legend>
          <p className="-mt-2 text-sm text-text-secondary">
            اختر أنواع المنتجات وحدد كمية كل نوع.
          </p>
          {fields.map((field, index) => (
            <div
              key={field.id}
              className="space-y-3 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40"
            >
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor={`package-item-variant-${index}`}
                  className="flex items-center gap-2 text-sm font-medium text-text-primary"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-text-secondary">
                    {index + 1}
                  </span>
                  النوع
                </label>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={`إزالة الوحدة ${index + 1}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger transition hover:bg-danger-soft"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    إزالة
                  </button>
                )}
              </div>
              <div>
                <Controller
                  control={control}
                  name={`items.${index}.variantId`}
                  render={({ field: controlledField }) => (
                    <PackageVariantSelector
                      id={`package-item-variant-${index}`}
                      value={controlledField.value}
                      options={variantChoices}
                      excludedVariantIds={
                        new Set(
                          selectedVariantIds.filter(
                            (variantId, selectedIndex) =>
                              selectedIndex !== index && Boolean(variantId),
                          ),
                        )
                      }
                      invalid={Boolean(errors.items?.[index]?.variantId)}
                      onChange={controlledField.onChange}
                    />
                  )}
                />
                {errors.items?.[index]?.variantId && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.items[index]?.variantId?.message}
                  </p>
                )}
              </div>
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
                  {...register(`items.${index}.quantity`, {
                    valueAsNumber: true,
                  })}
                />
                {errors.items?.[index]?.quantity && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.items[index]?.quantity?.message}
                  </p>
                )}
              </div>
            </div>
          ))}
          {errors.items?.message && (
            <p className="text-xs text-danger">{errors.items.message}</p>
          )}
          {unitsQuery.isLoading && !initialValues && (
            <LoadingSpinner
              label="جارٍ تحميل الأنواع المتاحة..."
              size="small"
              className="py-2"
            />
          )}
          {unitsQuery.isError && (
            <p role="alert" className="text-sm text-danger">
              تعذّر تحميل الأنواع المتاحة.
              <button
                type="button"
                onClick={() => void unitsQuery.refetch()}
                className="ms-2 font-semibold underline underline-offset-2"
              >
                إعادة المحاولة
              </button>
            </p>
          )}
          {!unitsQuery.isLoading &&
            !unitsQuery.isError &&
            variantChoices.length === 0 && (
              <div
                role="status"
                className="rounded-xl border border-dashed border-border bg-surface px-4 py-6 text-center text-sm text-text-secondary"
              >
                لا توجد أنواع متاحة للاختيار.
              </div>
            )}
          {fields.length < 50 && (
            <button
              type="button"
              disabled={
                !selectedVariantIds[fields.length - 1] ||
                remainingVariantChoices.length === 0
              }
              onClick={() => {
                if (
                  !selectedVariantIds[fields.length - 1] ||
                  remainingVariantChoices.length === 0
                ) {
                  return
                }

                append({
                  variantId: '',
                  quantity: 1,
                })
              }}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 px-4 py-3 text-sm font-semibold text-primary transition hover:border-primary hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} aria-hidden="true" />
              {selectedVariantIds[fields.length - 1]
                ? 'إضافة نوع'
                : 'اختر النوع أولًا'}
            </button>
          )}
          {unitsQuery.data && unitsQuery.data.length > 0 && (
            <p className="text-center text-xs text-text-muted">
              {variantChoices.length} نوعًا متاحًا للاختيار
            </p>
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
            disabled={
              isSubmitting ||
              variantChoices.length === 0 ||
              (unitsQuery.isLoading && !initialValues)
            }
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
