import { ApiError } from '@/shared/api/client'

export function getOperationsErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'انتهت صلاحية الجلسة. سجّل الدخول مجددًا.'
    if (error.status === 403) return 'ليس لديك صلاحية لإدارة العمليات.'
    if (error.status === 404) return 'السجل المطلوب غير موجود.'
    if (error.code === 'PHONE_NOT_VERIFIED') {
      return 'يجب التحقق من رقم هاتف الموظف قبل تفعيل الحساب.'
    }
    if (error.status === 409) {
      return 'تعذّر تنفيذ العملية بسبب تعارض في حالة السجل.'
    }
    if (error.status === 422) return error.message
    if (error.status === 429) {
      return 'تم تجاوز عدد المحاولات المسموح. انتظر قليلًا ثم حاول مجددًا.'
    }
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. حاول مجددًا بعد قليل.'
    }
    return error.message
  }

  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}
