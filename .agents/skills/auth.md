# Authentication Skill

This skill teaches you how to implement authentication in this project exactly as it is already done. Follow every pattern here without deviation.

---

## File Map

```
src/
├── api/client.ts                              ← Axios instance; Bearer token + 401 interceptors
├── types/api.ts                               ← Auth types: User, LoginRequest, RegisterRequest, AuthResponse, MeResponse
├── hooks/useAuthSession.tsx                   ← Global session verification + 401 handler registration
├── router/
│   ├── router.tsx                             ← Route tree with guard nesting
│   ├── ProtectedRoute.tsx                     ← Synchronous token check; redirects guests
│   └── GuestRoute.tsx                         ← Redirects logged-in users away from /login and /register
└── features/auth/
    ├── api/authApi.ts                         ← login(), register(), fetchCurrentUser()
    ├── components/
    │   ├── AuthSessionGate.tsx                ← Outermost route wrapper; renders pending/error states
    │   └── AuthCard.tsx                       ← Shared card shell for auth pages
    ├── hooks/
    │   ├── useLogin.ts                        ← Login mutation hook
    │   └── useRegister.ts                     ← Register mutation hook
    ├── lib/redirect.ts                        ← getSafeReturnPath() open-redirect guard
    ├── pages/
    │   ├── LoginPage.tsx                      ← Login form page
    │   └── RegisterPage.tsx                   ← Register form page
    ├── schemas/authSchemas.ts                 ← Zod schemas + inferred form types
    └── store/authStore.ts                     ← Zustand persist store: token + user
```

---

## 1. Types (`src/types/api.ts`)

All auth types live in the central API contract file. Never define them elsewhere.

```ts
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;   // max 80 chars
  email: string;
  password: string; // min 8, max 200 chars
}

export interface AuthResponse {
  token: string;  // JWT returned by both /auth/login and /auth/register
  user: User;
}

export interface MeResponse {
  user: User;     // returned by GET /auth/me
}
```

Errors from all endpoints follow `ApiErrorBody`. The field `error.response.data.error.message` is a user-safe string.

---

## 2. Auth Store (`features/auth/store/authStore.ts`)

The only Zustand store that uses `persist` middleware. LocalStorage key is `'kanbot-token'`. The entire state (token + user) is serialized — no custom `partialize`.

```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '../../../types/api'

interface AuthState {
  token: string | null
  user: User | null
  setAuth: (token: string, user: User) => void
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),
    }),
    { name: 'kanbot-token' },
  ),
)
```

**Rules:**
- Read state outside React with `useAuthStore.getState()` (used by the axios interceptors).
- Call `setAuth` after a successful login, register, or session rehydration.
- Call `clearAuth` only from the 401 interceptor or an explicit logout action.
- Never add `persist` to any other store in the project.

---

## 3. API Functions (`features/auth/api/authApi.ts`)

Three plain async functions using the shared `apiClient`. No hooks, no React.

```ts
import { apiClient } from '../../../api/client'
import type { AuthResponse, LoginRequest, MeResponse, RegisterRequest } from '../../../types/api'

export async function login(body: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', body)
  return data
}

export async function register(body: RegisterRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', body)
  return data
}

export async function fetchCurrentUser(): Promise<MeResponse> {
  const { data } = await apiClient.get<MeResponse>('/auth/me')
  return data
}
```

**Rules:**
- Always destructure `{ data }` and return `data` (not the full axios response).
- Never call `apiClient` from inside a hook or component.
- The `/auth/login` and `/auth/register` paths are excluded from the 401 session-expiry logic in the axios interceptor — keep those paths consistent.

---

## 4. Axios Client (`src/api/client.ts`)

The file has two interceptors that together form the runtime auth layer.

### Request interceptor — attaches the Bearer token

```ts
apiClient.interceptors.request.use((config) => {
  if (!apiBaseUrl) {
    return Promise.reject(new Error('VITE_API_URL is required…'))
  }
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

### Response interceptor — handles mid-session 401

```ts
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      !axios.isAxiosError(error) ||
      error.response?.status !== 401 ||
      /\/auth\/(login|register)\/?$/.test(error.config?.url ?? '') ||
      !useAuthStore.getState().token
    ) {
      return Promise.reject(error)   // pass through; not a session-expiry 401
    }

    // Determine where to send the user back after re-login
    const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`
    const returnTo =
      currentPath.startsWith('/login') || currentPath.startsWith('/register')
        ? '/projects'
        : currentPath

    // Wipe all client-side state
    useAuthStore.getState().clearAuth()
    useProjectStore.getState().setProjects([])
    queryClient.clear()

    // Redirect — prefer React Router navigate (registered by useAuthSession),
    // fall back to window.location.replace for cases where the hook is not mounted
    if (unauthorizedHandler) {
      unauthorizedHandler(returnTo)
    } else {
      const params = new URLSearchParams({ redirect: returnTo, expired: '1' })
      window.location.replace(`/login?${params.toString()}`)
    }

    return Promise.reject(error)
  },
)
```

### Registering the React Router navigate handler

The file exports a register/unregister function used by `useAuthSession`:

```ts
type UnauthorizedHandler = (returnTo: string) => void
let unauthorizedHandler: UnauthorizedHandler | null = null

export function registerUnauthorizedHandler(handler: UnauthorizedHandler) {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}
```

**Rules:**
- Never create a second axios instance.
- Never use `fetch` directly.
- Never put the API base URL inline in component or hook code — always use `apiClient`.
- Keep the `/auth/login` and `/auth/register` exclusion regex in the response interceptor so credential errors are not treated as session expiry.

---

## 5. `useAuthSession` (`src/hooks/useAuthSession.tsx`)

This hook lives in `src/hooks/` (not `features/auth/hooks/`) because `AuthSessionGate` sits at the router root, outside any single feature.

```ts
export function useAuthSession() {
  const token = useAuthStore((state) => state.token)
  const setAuth = useAuthStore((state) => state.setAuth)
  const navigate = useNavigate()

  // Wire React Router navigate into the axios 401 interceptor
  useEffect(() => {
    return registerUnauthorizedHandler((returnTo) => {
      const params = new URLSearchParams({ redirect: returnTo, expired: '1' })
      void navigate(`/login?${params.toString()}`, { replace: true })
    })
  }, [navigate])

  // Verify the stored token with the server on first load
  const sessionQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchCurrentUser,
    enabled: Boolean(token),   // no-op for logged-out visitors
    retry: false,
    staleTime: Infinity,       // only verify once per session
    refetchOnWindowFocus: false,
  })

  // Refresh the user object in the store after verification
  useEffect(() => {
    if (token && sessionQuery.data) {
      setAuth(token, sessionQuery.data.user)
    }
  }, [sessionQuery.data, setAuth, token])

  return {
    isPending: Boolean(token) && sessionQuery.isPending,
    isError:   Boolean(token) && sessionQuery.isError,
    refetch:   sessionQuery.refetch,
  }
}
```

**Key details:**
- `staleTime: Infinity` + `refetchOnWindowFocus: false` — the session is checked once; the 401 interceptor handles mid-session expiry.
- `enabled: Boolean(token)` — anonymous visitors skip the network call entirely; both `isPending` and `isError` are `false` for them.
- The `registerUnauthorizedHandler` effect returns its cleanup function directly as the `useEffect` return.

---

## 6. Route Guards

### Guard nesting order (must be preserved)

```
AuthSessionGate          ← async session check; renders pending/error UI
  GuestRoute             ← wraps /login and /register; redirects logged-in users away
  ProtectedRoute         ← wraps all app routes; redirects guests to /login
    AppLayout            ← app shell
      (page routes)
```

### `AuthSessionGate`

```tsx
export function AuthSessionGate() {
  const { isPending, isError, refetch } = useAuthSession()

  if (isPending) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="font-sans text-body text-text-secondary">Verifying your session…</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
        <ErrorBanner message="Could not verify your session. Check your connection and try again." />
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md bg-primary px-4 py-2 font-sans text-btn text-text-inverse transition-opacity hover:opacity-90"
        >
          Retry
        </button>
      </div>
    )
  }

  return <Outlet />
}
```

### `ProtectedRoute`

```tsx
export function ProtectedRoute() {
  const location = useLocation()
  const token = useAuthStore((s) => s.token)

  if (!token) {
    const redirect = `${location.pathname}${location.search}${location.hash}`
    return <Navigate to={`/login?redirect=${encodeURIComponent(redirect)}`} replace />
  }

  return <Outlet />
}
```

### `GuestRoute`

```tsx
export function GuestRoute() {
  const token = useAuthStore((s) => s.token)
  return token ? <Navigate to="/projects" replace /> : <Outlet />
}
```

**Rules:**
- Never add route-level auth logic inside page components.
- Never call `useParams()` for `projectId` directly — use `useProjectId()`.
- Guards read the token synchronously from the store; `AuthSessionGate` is the only place that makes a network call.

---

## 7. Router Declaration (`src/router/router.tsx`)

```tsx
export const router = createBrowserRouter([
  {
    element: <AuthSessionGate />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: '/login',    lazy: () => import('…/LoginPage').then(…) },
          { path: '/register', lazy: () => import('…/RegisterPage').then(…) },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/', element: <Navigate to="/projects" replace /> },
          {
            lazy: () => import('…/AppLayout').then(…),
            children: [/* app routes */],
          },
        ],
      },
    ],
  },
  { path: '*', lazy: () => import('…/NotFoundPage').then(…) },
])
```

`AuthSessionGate`, `GuestRoute`, and `ProtectedRoute` are eagerly imported (they are tiny and always needed). Every page is lazy-loaded for code splitting.

---

## 8. Zod Schemas (`features/auth/schemas/authSchemas.ts`)

Schemas live in `features/auth/schemas/`, not inside component files. Always export both the schema and its inferred type.

```ts
import { z } from 'zod'

export const loginSchema = z.object({
  email:    z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  name:            z.string().min(1, 'Name is required').max(80, 'Name must be 80 characters or fewer'),
  email:           z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password:        z.string().min(8, 'Password must be at least 8 characters').max(200, '…'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine(
  (data) => data.password === data.confirmPassword,
  { message: "Passwords don't match", path: ['confirmPassword'] },
)

export type LoginFormValues    = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
```

`confirmPassword` exists only for client-side validation — strip it before calling the mutation (see Register page below).

---

## 9. Mutation Hooks

Both hooks follow the same shape. `useLogin` additionally handles the `?redirect=` param.

### `useLogin` (`features/auth/hooks/useLogin.ts`)

```ts
export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const mutation = useMutation({
    mutationFn: (body: LoginRequest) => login(body),
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      const redirect = getSafeReturnPath(searchParams.get('redirect'))
      void navigate(redirect ?? '/projects', { replace: true })
    },
  })

  return {
    login:        mutation.mutate,
    isPending:    mutation.isPending,
    errorMessage: mutation.isError ? extractErrorMessage(mutation.error) : null,
    reset:        mutation.reset,
  }
}
```

### `useRegister` (`features/auth/hooks/useRegister.ts`)

```ts
export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()

  const mutation = useMutation({
    mutationFn: (body: RegisterRequest) => register(body),
    onSuccess: ({ token, user }) => {
      setAuth(token, user)
      void navigate('/projects', { replace: true })
    },
  })

  return {
    register:     mutation.mutate,
    isPending:    mutation.isPending,
    errorMessage: mutation.isError ? extractErrorMessage(mutation.error) : null,
    reset:        mutation.reset,
  }
}
```

**Rules:**
- Always use `extractErrorMessage` from `src/lib/extractError.ts` to build `errorMessage`.
- Return exactly `{ <verb>, isPending, errorMessage, reset }` — no extra fields.
- Call `setAuth` in `onSuccess`, never outside it.
- Never store the token in component state.

---

## 10. Redirect Utility (`features/auth/lib/redirect.ts`)

Prevents open-redirect attacks when consuming the `?redirect=` query param.

```ts
export function getSafeReturnPath(value: string | null): string | null {
  if (!value?.startsWith('/') || value.startsWith('//')) return null

  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin) return null
    if (url.pathname === '/login' || url.pathname === '/register') return null
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return null
  }
}
```

Always pass the raw `?redirect=` value through this function before navigating. If it returns `null`, fall back to `/projects`.

---

## 11. Auth Pages

Both pages follow the same structure: `useForm` + `zodResolver`, `<AuthCard>` wrapper, `<FormField>` + `<Input>` for each field, `<ErrorBanner>` for errors, `<Button isPending>` for submit.

### Login page pattern

```tsx
export function LoginPage() {
  const { login, isPending, errorMessage, reset } = useLogin()
  const [searchParams] = useSearchParams()
  const isSessionExpired = searchParams.get('expired') === '1'

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  function onSubmit(values: LoginFormValues) {
    reset()   // clear previous error before new attempt
    login(values)
  }

  return (
    <AuthCard>
      <h2 …>Welcome back</h2>
      {isSessionExpired && <ErrorBanner message="Your session has expired. Please log in again." />}
      {errorMessage && <ErrorBanner message={errorMessage} />}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" hasError={!!errors.email} {...register('email')} />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" hasError={!!errors.password} {...register('password')} />
        </FormField>
        <Button type="submit" isPending={isPending}>Log in</Button>
      </form>
      <p …>No account? <Link to="/register">Create one</Link></p>
    </AuthCard>
  )
}
```

### Register page — extra detail: strip `confirmPassword` before submit

```tsx
function onSubmit(values: RegisterFormValues) {
  const body = { ...values }
  delete (body as Partial<RegisterFormValues>).confirmPassword
  registerUser(body)
  reset()
}
```

`confirmPassword` is part of the Zod schema for client validation but is not sent to the API. Delete it from the spread before calling the mutation.

---

## 12. Query Key

| Data | Key |
|---|---|
| Current session / user | `['auth', 'me']` |

This key is used in `useAuthSession` with `staleTime: Infinity`. Never invalidate it manually — the 401 interceptor handles session expiry by clearing the entire query cache with `queryClient.clear()`.

---

## Checklist for Adding Authentication to a New Project

1. Add `User`, `LoginRequest`, `RegisterRequest`, `AuthResponse`, `MeResponse` to `src/types/api.ts`.
2. Create `features/auth/store/authStore.ts` — Zustand `persist`, key `'kanbot-token'`.
3. Create `features/auth/api/authApi.ts` — `login`, `register`, `fetchCurrentUser`.
4. Add Bearer token request interceptor and 401 response interceptor to `src/api/client.ts`, including `registerUnauthorizedHandler`.
5. Create `features/auth/schemas/authSchemas.ts` — `loginSchema`, `registerSchema`, export inferred types.
6. Create `features/auth/hooks/useLogin.ts` and `useRegister.ts` following the standard mutation hook shape.
7. Create `features/auth/lib/redirect.ts` with `getSafeReturnPath`.
8. Create `src/hooks/useAuthSession.tsx` — `useQuery` with `['auth', 'me']`, register the unauthorized handler.
9. Create `features/auth/components/AuthSessionGate.tsx` and `AuthCard.tsx`.
10. Create `src/router/ProtectedRoute.tsx` and `GuestRoute.tsx`.
11. Wire the guard nesting in `src/router/router.tsx`: `AuthSessionGate → GuestRoute | ProtectedRoute → AppLayout → pages`.
12. Create `features/auth/pages/LoginPage.tsx` and `RegisterPage.tsx`.
