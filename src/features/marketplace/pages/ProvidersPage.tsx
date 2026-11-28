export default function ProvidersPage() {
  // const usersQuery = usePlatformUsers(search, page, 20)
  // const updateUser = useUpdatePlatformUser()
  const providers = [
    { id: 'provider-1', name: 'ورشة الأمل للمعدات', phone: '+963944000001', status: 'ACTIVE' },
    { id: 'provider-2', name: 'تجهيزات البناء الحديثة', phone: '+963944000002', status: 'SUSPENDED' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">المزوّدون</h1><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">المزوّد</th><th className="px-4 py-3">الهاتف</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجراء</th></tr></thead><tbody>{providers.map((provider) => (<tr key={provider.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{provider.name}</td><td className="px-4 py-3" dir="ltr">{provider.phone}</td><td className="px-4 py-3">{provider.status}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">تفاصيل</button></td></tr>))}</tbody></table></div></div>
  )
}
