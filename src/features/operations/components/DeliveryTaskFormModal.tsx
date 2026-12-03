import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type {
  DeliveryTaskCreate,
  DeliveryTaskType,
} from '@/features/operations/types'

const taskTypes = [
  'DELIVERY_TO_CLIENT',
  'RETURN_PICKUP',
  'PICKUP_FROM_OWNER',
  'RETURN_TO_OWNER',
] as const satisfies readonly DeliveryTaskType[]

const taskFormSchema = z.object({
  orderItemId: z.string().uuid('أدخل معرّف عنصر طلب بصيغة UUID صحيحة'),
  taskType: z.enum(taskTypes),
  scheduledAt: z.string(),
  notes: z.string().max(1000, 'الملاحظات طويلة جدًا'),
})

type TaskFormValues = z.infer<typeof taskFormSchema>

interface DeliveryTaskFormModalProps {
  isOpen: boolean
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (input: DeliveryTaskCreate) => void
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function DeliveryTaskFormModal({
  isOpen,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: DeliveryTaskFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      orderItemId: '',
      taskType: 'DELIVERY_TO_CLIENT',
      scheduledAt: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (isOpen) {
      reset({
        orderItemId: '',
        taskType: 'DELIVERY_TO_CLIENT',
        scheduledAt: '',
        notes: '',
      })
    }
  }, [isOpen, reset])

  const submitForm = (values: TaskFormValues) => {
    onSubmit({
      orderItemId: values.orderItemId,
      taskType: values.taskType,
      scheduledAt: values.scheduledAt
        ? new Date(values.scheduledAt).toISOString()
        : undefined,
      notes: values.notes.trim() || undefined,
    })
  }

  return (
    <Modal isOpen={isOpen} title="إنشاء مهمة توصيل" onClose={onClose}>
      <form onSubmit={handleSubmit(submitForm)} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="task-order-item-id"
            className="mb-2 block font-medium text-text-primary"
          >
            معرّف عنصر الطلب
          </label>
          <input
            id="task-order-item-id"
            dir="ltr"
            placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
            aria-invalid={Boolean(errors.orderItemId)}
            className={`${fieldClassName} text-left`}
            {...register('orderItemId')}
          />
          {errors.orderItemId && (
            <p className="mt-1.5 text-xs text-danger">
              {errors.orderItemId.message}
            </p>
          )}
          <p className="mt-1.5 text-xs text-text-secondary">
            تتطلب واجهة API معرّف عنصر الطلب؛ لا يتوفر حاليًا endpoint للطلبات في
            لوحة الإدارة لاختياره تلقائيًا.
          </p>
        </div>

        <div>
          <label
            htmlFor="task-type"
            className="mb-2 block font-medium text-text-primary"
          >
            نوع المهمة
          </label>
          <select
            id="task-type"
            className={fieldClassName}
            {...register('taskType')}
          >
            <option value="DELIVERY_TO_CLIENT">توصيل إلى العميل</option>
            <option value="RETURN_PICKUP">استلام الإرجاع من العميل</option>
            <option value="PICKUP_FROM_OWNER">استلام من المالك</option>
            <option value="RETURN_TO_OWNER">إعادة إلى المالك</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="task-scheduled-at"
            className="mb-2 block font-medium text-text-primary"
          >
            الموعد (اختياري)
          </label>
          <input
            id="task-scheduled-at"
            type="datetime-local"
            className={fieldClassName}
            {...register('scheduledAt')}
          />
        </div>

        <div>
          <label
            htmlFor="task-notes"
            className="mb-2 block font-medium text-text-primary"
          >
            ملاحظات (اختياري)
          </label>
          <textarea
            id="task-notes"
            rows={3}
            maxLength={1000}
            aria-invalid={Boolean(errors.notes)}
            className={fieldClassName}
            {...register('notes')}
          />
          {errors.notes && (
            <p className="mt-1.5 text-xs text-danger">{errors.notes.message}</p>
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
            {isSubmitting ? 'جارٍ الإنشاء...' : 'إنشاء المهمة'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
