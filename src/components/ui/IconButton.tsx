import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type IconButtonVariant =
  | 'neutral'
  | 'edit'
  | 'danger'
  | 'success'
  | 'accept'
  | 'warning'

interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> {
  icon: ReactNode
  ariaLabel: string
  variant?: IconButtonVariant
}

const variantClasses: Record<IconButtonVariant, string> = {
  neutral:
    'text-text-secondary hover:bg-surface-muted hover:text-text-primary focus-visible:ring-border-strong',
  edit:
    'text-primary hover:bg-primary-soft focus-visible:ring-primary',
  danger:
    'text-danger hover:bg-danger-soft focus-visible:ring-danger',
  success:
    'text-success hover:bg-success-soft focus-visible:ring-success',
  accept:
    'text-success hover:bg-success-soft focus-visible:ring-success',
  warning:
    'text-warning hover:bg-warning-soft focus-visible:ring-warning',
}

export default function IconButton({
  icon,
  ariaLabel,
  variant = 'neutral',
  className = '',
  title,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      className={[
        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200',
        'hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-surface',
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0',
        variantClasses[variant],
        className,
      ].filter(Boolean).join(' ')}
    >
      {icon}
    </button>
  )
}
