import { z } from 'zod'

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, 'أدخل رقم الهاتف بالصيغة الدولية، مثل +963912345678')

export const forgotPasswordSchema = z.object({
  phone: phoneSchema,
})

export const verifyOtpSchema = z.object({
  phone: phoneSchema,
  otp: z.string().regex(/^\d{6}$/, 'أدخل رمز التحقق المكوّن من 6 أرقام'),
})

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(12, 'كلمة المرور يجب ألا تقل عن 12 حرفًا')
      .max(72, 'كلمة المرور يجب ألا تتجاوز 72 حرفًا'),
    passwordConfirmation: z
      .string()
      .min(1, 'أعد إدخال كلمة المرور'),
  })
  .refine((values) => values.password === values.passwordConfirmation, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['passwordConfirmation'],
  })

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>
export type VerifyOtpFormValues = z.infer<typeof verifyOtpSchema>
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>
