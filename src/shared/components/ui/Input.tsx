import { type InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/shared/utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'h-11 w-full rounded-lg border bg-white px-4 text-sm text-gray-800 outline-none transition-colors placeholder:text-gray-400',
          'focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20',
          'dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-500',
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20'
            : 'border-gray-200 dark:border-gray-700',
          className,
        )}
        {...props}
      />
    )
  },
)
Input.displayName = 'Input'
