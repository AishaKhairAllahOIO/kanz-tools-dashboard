export default function DashboardPage() {
  // const overviewQuery = useDashboardOverview()
  const stats = [
    { label: 'الطلبات', value: '248' },
    { label: 'المهام النشطة', value: '36' },
    { label: 'المزوّدون', value: '42' },
    { label: 'المدفوعات المعلقة', value: '12' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">لوحة التحكم</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <article key={stat.label} className="rounded-xl border border-border bg-surface p-5">
            <p className="text-sm text-text-secondary">{stat.label}</p>
            <p className="mt-2 text-3xl font-bold text-text-primary">{stat.value}</p>
          </article>
        ))}
      </div>
    </div>
  )
}
