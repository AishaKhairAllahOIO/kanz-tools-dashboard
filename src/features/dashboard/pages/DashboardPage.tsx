import {
  ActivitySource,
  ArrowLeftDown,
  ArrowLeftUp,
  BellRing,
  Box,
  Calendar,
  ChartHistogram,
  Good,
  Peoples,
  Shield,
  ShoppingCart,
  Time,
  WalletOne,
} from '@icon-park/react'
import { useMemo } from 'react'
import { AppIcon, type IconParkIcon } from '@/components/ui/AppIcon'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import {
  useDashboardActivity,
  useDashboardStatistics,
} from '@/features/dashboard/hooks/useDashboardData'

type DataRecord = Record<string, unknown>

const metricLabels: Record<string, string> = {
  active: 'النشطة',
  admins: 'المشرفون',
  categories: 'التصنيفات',
  completed: 'المكتملة',
  customers: 'العملاء',
  employees: 'الموظفون',
  orders: 'الطلبات',
  order: 'الطلبات',
  packages: 'الباقات',
  package: 'الباقات',
  payouts: 'المدفوعات',
  payout: 'المدفوعات',
  pending: 'قيد الانتظار',
  products: 'المنتجات',
  product: 'المنتجات',
  revenue: 'الإيرادات',
  tasks: 'المهام',
  task: 'المهام',
  technicians: 'الفنيون',
  technician: 'الفنيون',
  total: 'الإجمالي',
  units: 'الوحدات',
  unit: 'الوحدات',
  users: 'المستخدمون',
  user: 'المستخدمون',
}

const metricPathLabels: Record<string, string> = {
  averagerating: 'متوسط التقييم',
  platformcommission: 'عمولة المنصة',
  publicunits: 'الوحدات المنشورة',
  rentalrevenue: 'إيرادات التأجير',
  totalorders: 'إجمالي الطلبات',
  totalusers: 'إجمالي المستخدمين',
  unitreviewcount: 'عدد تقييمات الوحدات',
}

const metricIcons: Array<{ matches: string[]; icon: IconParkIcon }> = [
  { matches: ['user', 'customer', 'admin', 'employee'], icon: Peoples },
  { matches: ['order', 'purchase'], icon: ShoppingCart },
  { matches: ['revenue', 'amount', 'payout', 'earning'], icon: WalletOne },
  { matches: ['product', 'package', 'category', 'unit', 'store', 'company'], icon: Box },
  { matches: ['task', 'reservation'], icon: Calendar },
  { matches: ['technician'], icon: Shield },
  { matches: ['active', 'complete', 'approved'], icon: Good },
]

const metricAccents = [
  'from-primary-soft to-primary/5 text-primary',
  'from-accent-soft to-accent/5 text-accent',
  'from-primary/15 to-accent/5 text-primary',
  'from-accent/15 to-primary/5 text-accent',
]

const actionLabels: Record<string, string> = {
  approve: 'اعتماد',
  approved: 'اعتماد',
  assign: 'إسناد',
  assigned: 'إسناد',
  complete: 'إكمال',
  completed: 'إكمال',
  create: 'إنشاء',
  created: 'إنشاء',
  delete: 'حذف',
  deleted: 'حذف',
  login: 'تسجيل دخول',
  reject: 'رفض',
  rejected: 'رفض',
  update: 'تحديث',
  updated: 'تحديث',
}

function isRecord(value: unknown): value is DataRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unwrapData(value: unknown): unknown {
  let current = value

  for (let depth = 0; depth < 3 && isRecord(current) && 'data' in current; depth += 1) {
    current = current.data
  }

  return current
}

function getActivityItems(value: unknown): DataRecord[] {
  const data = unwrapData(value)
  if (Array.isArray(data)) return data.filter(isRecord)
  if (!isRecord(data)) return []

  for (const key of ['items', 'activities', 'results', 'activity', 'logs']) {
    if (Array.isArray(data[key])) return data[key].filter(isRecord)
  }

  return []
}

function humanizeKey(key: string): string {
  const pathLabel = metricPathLabels[key.toLowerCase().replace(/[\s_-]+/g, '')]
  if (pathLabel) return pathLabel

  const normalized = key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_-]+/g, ' ')
  const words = normalized.trim().split(/\s+/)
  const translated = words.map((word) => metricLabels[word.toLowerCase()] ?? word)
  return translated.join(' ')
}

function metricIcon(key: string): IconParkIcon {
  const normalized = key.toLowerCase()
  return metricIcons.find(({ matches }) => matches.some((match) => normalized.includes(match)))?.icon
    ?? ChartHistogram
}

function metricEntries(value: unknown): Array<{ key: string; value: unknown }> {
  const data = unwrapData(value)
  const entries: Array<{ key: string; value: unknown }> = []

  function collect(current: unknown, path: string[], depth: number) {
    if (!isRecord(current) || depth > 3) return

    for (const [key, nestedValue] of Object.entries(current)) {
      if (
        /^(id|currency|.*(?:created|updated|deleted|timestamp|date|time).*at?)$/i.test(key)
      ) continue
      const nextPath = [...path, key]

      if (
        typeof nestedValue === 'number'
        || typeof nestedValue === 'string'
        || typeof nestedValue === 'boolean'
      ) {
        entries.push({ key: nextPath.join(' '), value: nestedValue })
      } else if (isRecord(nestedValue)) {
        collect(nestedValue, nextPath, depth + 1)
      }
    }
  }

  if (Array.isArray(data)) {
    for (const [index, item] of data.entries()) {
      if (!isRecord(item)) continue
      const label = item.label ?? item.name ?? item.title ?? `مؤشر ${index + 1}`
      const value = item.value ?? item.count ?? item.total
      if (typeof value === 'number' || typeof value === 'string') {
        entries.push({ key: String(label), value })
      }
    }
  } else {
    collect(data, [], 0)
  }

  return entries
}

function formatMetric(value: unknown, key: string, currency: string): string {
  const isMoney = /(revenue|commission|amount|payout|earning|دخل|إيراد|عمولة)/i.test(key)

  if (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)))) {
    const number = new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 2 }).format(Number(value))
    if (isMoney) return `${number} ${currency === 'SYP' ? 'ل.س' : currency}`
    return number
  }

  if (typeof value === 'boolean') return value ? 'نعم' : 'لا'
  return typeof value === 'string' ? value : '—'
}

function getStatisticsCurrency(value: unknown): string {
  const data = unwrapData(value)
  return isRecord(data) && typeof data.currency === 'string' ? data.currency : 'SYP'
}

function textValue(value: unknown): string | undefined {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (!isRecord(value)) return undefined

  for (const key of ['fullName', 'name', 'title', 'email', 'phone']) {
    const nestedValue = value[key]
    if (typeof nestedValue === 'string' && nestedValue.trim()) return nestedValue
  }

  return undefined
}

function firstText(record: DataRecord, keys: string[]): string | undefined {
  for (const key of keys) {
    const text = textValue(record[key])
    if (text?.trim()) return text.trim()
  }

  return undefined
}

function activityTitle(item: DataRecord): string {
  const explicitTitle = firstText(item, ['title'])
  if (explicitTitle) return explicitTitle

  const action = firstText(item, ['action', 'event', 'type'])
  const entity = firstText(item, ['entityType', 'entity', 'resource'])
  if (action) {
    const normalizedAction = action.toLowerCase().replace(/[_\s-]+/g, '')
    const translatedAction = actionLabels[normalizedAction] ?? action.replace(/[_-]+/g, ' ')
    return entity ? `${translatedAction} ${humanizeKey(entity)}` : translatedAction
  }

  return firstText(item, ['message', 'description', 'activity']) ?? 'نشاط جديد'
}

function activityDescription(item: DataRecord, title: string): string | undefined {
  const description = firstText(item, ['description', 'message', 'details', 'note'])
  return description && description !== title ? description : undefined
}

function activityDate(item: DataRecord): string | undefined {
  const value = firstText(item, ['createdAt', 'created_at', 'timestamp', 'occurredAt', 'date'])
  if (!value) return undefined

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat('ar-SA', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function initials(name?: string): string {
  if (!name) return '؟'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

function ErrorState({ onRetry, error }: { onRetry: () => void; error: Error }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-danger/20 bg-danger-soft/40 px-5 py-10 text-center">
      <AppIcon icon={ActivitySource} size={26} className="text-danger" />
      <p className="mt-3 font-semibold text-text-primary">تعذر تحميل البيانات</p>
      <p className="mt-1 text-sm text-text-secondary">
        {error.message || 'تحقق من اتصالك ثم حاول مرة أخرى.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        إعادة المحاولة
      </button>
    </div>
  )
}

export default function DashboardPage() {
  const activityQuery = useDashboardActivity()
  const statisticsQuery = useDashboardStatistics()
  const metrics = metricEntries(statisticsQuery.data)
  const currency = getStatisticsCurrency(statisticsQuery.data)
  const activities = getActivityItems(activityQuery.data)

  // Formatted once per mount — the date doesn't change within a session.
  const currentDate = useMemo(
    () =>
      new Intl.DateTimeFormat('ar-SA', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    [],
  )
  if (activityQuery.isPending || statisticsQuery.isPending) {
    return <LoadingSpinner label="جارٍ تحميل لوحة التحكم..." fullPage />
  }

  const isRefreshing = activityQuery.isFetching || statisticsQuery.isFetching

  return (
    <div className="dashboard-page mx-auto max-w-[1500px] space-y-7 pb-10" dir="rtl">
      <section className="dashboard-hero dashboard-entrance relative isolate overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-surface via-surface to-secondary px-6 py-7 shadow-xl shadow-black/10 sm:px-9 sm:py-9">
        <div className="dashboard-orb pointer-events-none absolute -left-16 -top-28 -z-10 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="dashboard-orb dashboard-orb-delay pointer-events-none absolute bottom-0 left-1/3 -z-10 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-success/20 bg-success-soft/60 px-3 py-1.5 text-xs font-semibold text-success">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
              </span>
              لوحة تحكم Kanz
            </div>
            <p className="text-sm text-text-secondary">{currentDate}</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              أهلاً بعودتك
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-text-secondary sm:text-base">
              لمحة واحدة تجمع نبض المنصة وآخر ما يحدث فيها. إليك ملخص اليوم.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden h-36 w-36 items-center justify-center sm:flex">
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-primary/20 bg-canvas/40">
                <div className="absolute inset-2 rounded-full border border-dashed border-accent/30 dashboard-orbit" />
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary-soft text-primary shadow-lg shadow-primary/10">
                  <AppIcon icon={ChartHistogram} size={31} />
                </div>
                <span className="absolute bottom-5 left-5 h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_16px_var(--color-accent)]" />
                <span className="absolute right-5 top-5 h-2 w-2 rounded-full bg-primary shadow-[0_0_16px_var(--color-primary)]" />
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-canvas/40 px-3.5 py-2.5 text-xs text-text-secondary">
            <AppIcon icon={ActivitySource} size={16} className="text-accent" />
            متابعة مباشرة للنشاط
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-canvas/40 px-3.5 py-2.5 text-xs text-text-secondary">
            <AppIcon icon={Shield} size={16} className="text-primary" />
            مساحة الإدارة
          </div>
        </div>
      </section>

      <section aria-labelledby="statistics-heading" className="dashboard-entrance dashboard-entrance-delay-1">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">نظرة عامة</p>
            <h2 id="statistics-heading" className="mt-1 text-xl font-bold text-text-primary">
              مؤشرات المنصة
            </h2>
          </div>
          <span className="hidden items-center gap-1.5 text-xs text-text-muted sm:flex">
            <AppIcon icon={ChartHistogram} size={15} />
            إحصائيات محدثة
          </span>
        </div>

        {statisticsQuery.isError ? (
          <ErrorState error={statisticsQuery.error} onRetry={() => void statisticsQuery.refetch()} />
        ) : metrics.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.slice(0, 8).map((metric, index) => {
              const Icon = metricIcon(metric.key)
              const accent = metricAccents[index % metricAccents.length]

              return (
                <article
                  key={`${metric.key}-${index}`}
                  style={{ animationDelay: `${index * 75}ms` }}
                  data-tone={['warm', 'cool', 'neutral'][index % 3]}
                  className="dashboard-card dashboard-metric-card dashboard-entrance group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-black/10"
                >
                  <div className={`absolute -left-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${accent.split(' ').slice(0, 2).join(' ')} opacity-70 blur-2xl transition group-hover:scale-125`} />
                  <div className="relative flex items-start justify-between">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${accent}`}>
                      <AppIcon icon={Icon} size={21} />
                    </span>
                    <span className="rounded-full border border-border bg-canvas/50 px-2.5 py-1 text-[10px] font-medium text-text-muted">
                      إجمالي
                    </span>
                  </div>
                  <p className="relative mt-5 text-sm font-medium text-text-secondary">
                    {humanizeKey(metric.key)}
                  </p>
                  <p className="relative mt-1 truncate text-3xl font-bold tracking-tight text-text-primary" title={String(metric.value)}>
                    {formatMetric(metric.value, metric.key, currency)}
                  </p>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-10 text-center">
            <AppIcon icon={Box} size={27} className="text-text-muted" />
            <p className="mt-3 font-semibold text-text-primary">لا توجد مؤشرات للعرض حالياً</p>
            <p className="mt-1 text-sm text-text-secondary">ستظهر إحصائيات المنصة هنا عند توفرها.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="activity-heading" className="dashboard-entrance dashboard-entrance-delay-2 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <div className="dashboard-card overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">آخر المستجدات</p>
              <h2 id="activity-heading" className="mt-1 text-lg font-bold text-text-primary">
                سجل النشاط
              </h2>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <AppIcon icon={BellRing} size={20} />
            </span>
          </div>

          <div className="p-5 sm:px-6">
            {activityQuery.isError ? (
              <ErrorState error={activityQuery.error} onRetry={() => void activityQuery.refetch()} />
            ) : activities.length > 0 ? (
              <ol className="divide-y divide-border/70">
                {activities.slice(0, 8).map((item, index) => {
                  const title = activityTitle(item)
                  const actor = firstText(item, ['actor', 'user', 'performedBy', 'admin', 'createdBy'])
                  const date = activityDate(item)
                  const description = activityDescription(item, title)
                  const isInbound = /create|created|approve|approved|complete|completed/i.test(title)

                  return (
                    <li key={String(item.id ?? `${title}-${index}`)} style={{ animationDelay: `${index * 90}ms` }} className="dashboard-entrance relative flex gap-4 py-4 first:pt-1 last:pb-1">
                      <div className="relative flex shrink-0 flex-col items-center">
                        <span className={`flex h-10 w-10 items-center justify-center rounded-full border border-border ${index % 2 === 0 ? 'bg-primary-soft text-primary' : 'bg-accent-soft text-accent'}`}>
                          <AppIcon icon={isInbound ? ArrowLeftDown : ArrowLeftUp} size={18} />
                        </span>
                        {index < Math.min(activities.length, 8) - 1 && (
                          <span className="absolute top-12 h-[calc(100%-1rem)] w-px bg-border" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          <p className="font-semibold text-text-primary">{title}</p>
                          {date && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-text-muted">
                              <AppIcon icon={Time} size={13} />
                              {date}
                            </span>
                          )}
                        </div>
                        {description && <p className="mt-1 text-sm leading-6 text-text-secondary">{description}</p>}
                        {actor && (
                          <div className="mt-2 inline-flex items-center gap-2 text-xs text-text-muted">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface-muted text-[9px] font-bold text-text-secondary">
                              {initials(actor)}
                            </span>
                            {actor}
                          </div>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <div className="py-12 text-center">
                <AppIcon icon={ActivitySource} size={27} className="text-text-muted" />
                <p className="mt-3 font-semibold text-text-primary">لا يوجد نشاط حديث</p>
                <p className="mt-1 text-sm text-text-secondary">سيظهر هنا آخر ما يحدث على المنصة.</p>
              </div>
            )}
          </div>
        </div>

        <aside className="dashboard-card dashboard-note-card relative isolate flex min-h-64 flex-col justify-between overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-accent-soft via-surface to-surface p-6">
          <div className="pointer-events-none absolute -left-12 -top-12 -z-10 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
          <div>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/20 bg-accent-soft text-accent">
              <AppIcon icon={ActivitySource} size={24} />
            </span>
            <h3 className="mt-5 text-xl font-bold text-text-primary">كل شيء في مكان واحد</h3>
            <p className="mt-2 text-sm leading-7 text-text-secondary">
              تابع مؤشرات الأداء والنشاط الإداري لتبقى على اطلاع دائم بما يجري في Kanz.
            </p>
          </div>
          <div className="mt-8 flex items-center justify-between border-t border-border/80 pt-4 text-xs text-text-muted">
            <span>آخر مزامنة</span>
            <span className="font-medium text-text-secondary">
              {isRefreshing ? 'جارٍ التحديث…' : 'مباشرة من الخادم'}
            </span>
          </div>
        </aside>
      </section>
    </div>
  )
}
