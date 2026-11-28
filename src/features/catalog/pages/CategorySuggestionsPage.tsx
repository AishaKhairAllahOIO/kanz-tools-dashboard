export default function CategorySuggestionsPage() {
  // const requestsQuery = useCategoryRequests(status, page, 20)
  // const decideRequest = useDecideCategoryRequest()
  const requests = [
    { id: 'req-1', name: 'معدات اللحام', status: 'PENDING', description: 'معدات وأدوات اللحام المختلفة' },
    { id: 'req-2', name: 'أدوات النجارة', status: 'APPROVED', description: 'معدات النجارة الخشبية' },
  ]
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text-primary">اقتراحات التصنيفات</h1>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الاسم</th><th className="px-4 py-3">الوصف</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجراء</th></tr></thead>
          <tbody>{requests.map((request) => (<tr key={request.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{request.name}</td><td className="px-4 py-3 text-text-secondary">{request.description}</td><td className="px-4 py-3">{request.status}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm" disabled={request.status !== 'PENDING'}>اتخاذ قرار</button></td></tr>))}</tbody>
        </table>
      </div>
    </div>
  )
}
