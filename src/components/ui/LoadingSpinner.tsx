interface LoadingSpinnerProps {
  label: string
  fullPage?: boolean
  size?: 'small' | 'default'
  className?: string
}

export default function LoadingSpinner({
  label,
  fullPage = false,
  size = 'default',
  className = '',
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-center text-sm text-text-secondary ${
        fullPage
          ? 'min-h-[calc(100dvh-6.5rem)] lg:min-h-[calc(100dvh-4rem)]'
          : ''
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-border border-t-primary ${
          size === 'small' ? 'h-5 w-5 border-2' : 'h-9 w-9 border-[3px]'
        }`}
      />
      <span>{label}</span>
    </div>
  )
}
