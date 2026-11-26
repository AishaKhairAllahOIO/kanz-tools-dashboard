import type { SignInFormData } from '../components/schema'

export type { SignInFormData }

export interface SocialAuthProvider {
  id: string
  name: string
  icon: React.ReactNode
}
