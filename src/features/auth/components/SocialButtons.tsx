import { cn } from '@/shared/utils/cn'
import { GlobeIcon, XIcon } from 'lucide-react'

interface SocialProvider {
  id: string
  name: string
  icon: React.ReactNode
}

const socialProviders: SocialProvider[] = [
  {
    id: 'google',
    name: 'Google',
    icon: <GlobeIcon className="size-5" />,
  },
  {
    id: 'x',
    name: 'X',
    icon: <XIcon className="size-5" />,
  },
]

interface SocialButtonsProps {
  onSelectProvider?: (providerId: string) => void
  className?: string
}

export function SocialButtons({ onSelectProvider, className }: SocialButtonsProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5', className)}>
      {socialProviders.map((provider) => (
        <button
          key={provider.id}
          type="button"
          onClick={() => onSelectProvider?.(provider.id)}
          className="inline-flex items-center justify-center gap-3 rounded-lg bg-gray-100 px-7 py-3 text-sm font-normal text-gray-700 transition-colors hover:bg-gray-200 hover:text-gray-800 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10"
        >
          {provider.icon}
          Sign in with {provider.name}
        </button>
      ))}
    </div>
  )
}
