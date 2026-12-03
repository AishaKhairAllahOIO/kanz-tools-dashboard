import { z } from 'zod'

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(
      /^\+[1-9]\d{7,14}$/,
      'أدخل رقم الهاتف بالصيغة الدولية، مثل +963912345678',
    ),
  password: z
    .string()
    .min(1, 'أدخل كلمة المرور')
    .max(72, 'كلمة المرور يجب ألا تتجاوز 72 حرفًا'),
})

export type LoginFormValues = z.infer<typeof loginSchema>
