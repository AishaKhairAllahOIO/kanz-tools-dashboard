import { useState } from 'react'
import { X } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type {
  ConditionGrade,
  CreateCompanyUnitInput,
} from '@/features/marketplace/types'

const companyUnitFormSchema = z.object({
  title: z.string().trim().min(2, 'اسم الوحدة قصير جدًا').max(200),
  description: z.string().max(5000, 'الوصف طويل جدًا'),
  rentalPrice: z
    .string()
    .regex(/^\d+(?:\.\d{1,2})?$/, 'أدخل سعرًا موجبًا مع منزلتين عشريتين كحد أقصى')
    .refine((value) => Number(value) >= 0.01, 'يجب أن يكون السعر أكبر من صفر')
    .refine(
      (value) => Number(value) <= 9999999999.99,
      'السعر أكبر من الحد المسموح',
    ),
  conditionGrade: z.enum(['', 'EXCELLENT', 'GOOD', 'FAIR', 'DAMAGED']),
})

type CompanyUnitFormValues = z.infer<typeof companyUnitFormSchema>

interface CompanyUnitFormModalProps {
  isOpen: boolean
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (input: CreateCompanyUnitInput, files: File[]) => void
}

const emptyValues: CompanyUnitFormValues = {
  title: '',
  description: '',
  rentalPrice: '',
  conditionGrade: '',
}

const acceptedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxImageSize = 10 * 1024 * 1024
const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function CompanyUnitFormModal({
  isOpen,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: CompanyUnitFormModalProps) {
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompanyUnitFormValues>({
    resolver: zodResolver(companyUnitFormSchema),
    defaultValues: emptyValues,
  })

  const handleFileSelection = (selectedFiles: FileList | null) => {
    if (!selectedFiles) return

    const validFiles: File[] = []
    const invalidFiles: string[] = []

    for (const file of Array.from(selectedFiles)) {
      if (!acceptedImageTypes.has(file.type)) {
        invalidFiles.push(`${file.name}: نوع الملف غير مدعوم`)
      } else if (file.size > maxImageSize) {
        invalidFiles.push(`${file.name}: الحد الأقصى لحجم الصورة 10 ميغابايت`)
      } else {
        validFiles.push(file)
      }
    }

    setFiles((currentFiles) => [...currentFiles, ...validFiles])
    setFileError(invalidFiles.join('، '))
  }

  const submitForm = (values: CompanyUnitFormValues) => {
    const conditionGrade: ConditionGrade | null =
      values.conditionGrade === '' ? null : values.conditionGrade

    onSubmit(
      {
        title: values.title,
        description: values.description.trim() || undefined,
        rentalPrice: Number(values.rentalPrice),
        conditionGrade,
      },
      files,
    )
  }

  return (
    <Modal isOpen={isOpen} title="إضافة وحدة للشركة" onClose={onClose}>
      <form onSubmit={handleSubmit(submitForm)} noValidate className="space-y-5">
        <div>
          <label htmlFor="company-unit-title" className="mb-2 block font-medium">
            اسم الوحدة
          </label>
          <input
            id="company-unit-title"
            autoFocus
            maxLength={200}
            aria-invalid={Boolean(errors.title)}
            className={fieldClassName}
            {...register('title')}
          />
          {errors.title && (
            <p className="mt-1.5 text-xs text-danger">{errors.title.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="company-unit-price"
            className="mb-2 block font-medium"
          >
            سعر الإيجار
          </label>
          <input
            id="company-unit-price"
            type="number"
            min="0.01"
            max="9999999999.99"
            step="0.01"
            inputMode="decimal"
            aria-invalid={Boolean(errors.rentalPrice)}
            className={fieldClassName}
            {...register('rentalPrice')}
          />
          {errors.rentalPrice && (
            <p className="mt-1.5 text-xs text-danger">
              {errors.rentalPrice.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="company-unit-condition"
            className="mb-2 block font-medium"
          >
            حالة الوحدة
          </label>
          <select
            id="company-unit-condition"
            className={fieldClassName}
            {...register('conditionGrade')}
          >
            <option value="">غير محددة</option>
            <option value="EXCELLENT">ممتازة</option>
            <option value="GOOD">جيدة</option>
            <option value="FAIR">مقبولة</option>
            <option value="DAMAGED">متضررة</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="company-unit-description"
            className="mb-2 block font-medium"
          >
            الوصف
          </label>
          <textarea
            id="company-unit-description"
            rows={3}
            maxLength={5000}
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

        <div>
          <label htmlFor="company-unit-media" className="mb-2 block font-medium">
            صور الوحدة
          </label>
          <input
            id="company-unit-media"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event) => {
              handleFileSelection(event.currentTarget.files)
              event.currentTarget.value = ''
            }}
            className="block w-full text-sm text-text-secondary file:me-3 file:rounded-lg file:border-0 file:bg-surface-muted file:px-3 file:py-2 file:font-medium file:text-text-primary"
          />
          <p className="mt-1.5 text-xs text-text-secondary">
            JPEG أو PNG أو WebP، بحد أقصى 10 ميغابايت للصورة.
          </p>
          {files.length > 0 && (
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-lg bg-surface-muted px-3 py-2 text-sm"
                >
                  <span className="truncate">{file.name}</span>
                  <button
                    type="button"
                    aria-label={`إزالة ${file.name}`}
                    onClick={() =>
                      setFiles((currentFiles) =>
                        currentFiles.filter((_, fileIndex) => fileIndex !== index),
                      )
                    }
                    className="rounded p-1 text-text-secondary hover:text-danger"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {fileError && (
            <p role="alert" className="mt-2 text-xs text-danger">
              {fileError}
            </p>
          )}
        </div>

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
            {isSubmitting ? 'جارٍ الرفع والحفظ...' : 'إضافة الوحدة'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
