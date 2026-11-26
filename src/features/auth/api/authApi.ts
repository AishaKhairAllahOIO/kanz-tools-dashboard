import type { SignInFormData } from '../components/schema'

export interface LoginResponse {
  token: string
  user: {
    id: string
    name: string
    email: string
  }
}

/** Stub — replace with a real API call when the backend is ready. */
export async function login(data: SignInFormData): Promise<LoginResponse> {
  await new Promise((r) => setTimeout(r, 800)) // simulate latency
  if (data.email && data.password) {
    return {
      token: 'stub_token_' + Date.now(),
      user: { id: '1', name: 'Admin User', email: data.email },
    }
  }
  throw new Error('Invalid credentials')
}
