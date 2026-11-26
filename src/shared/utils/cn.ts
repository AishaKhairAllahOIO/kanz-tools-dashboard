type ClassValue = string | undefined | null | false | Record<string, boolean>

function toClass(val: ClassValue): string {
  if (!val) return ''
  if (typeof val === 'string') return val
  return Object.entries(val)
    .filter(([, active]) => active)
    .map(([cls]) => cls)
    .join(' ')
}

export function cn(...args: ClassValue[]): string {
  return args.map(toClass).filter(Boolean).join(' ')
}
