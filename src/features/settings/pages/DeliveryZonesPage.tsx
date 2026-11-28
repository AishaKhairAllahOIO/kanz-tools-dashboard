export default function DeliveryZonesPage() {
  // لا يوجد endpoint لمناطق التوصيل في Swagger
  const zones = [
    { id: 'zone-1', name: 'دمشق - الشمال', active: true },
    { id: 'zone-2', name: 'دمشق - الجنوب', active: true },
  ]
  return (
    <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">مناطق التوصيل</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة منطقة</button></div><div className="grid gap-4 md:grid-cols-2">{zones.map((zone) => (<article key={zone.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{zone.name}</h2><p className="mt-2 text-sm text-text-secondary">{zone.active ? 'نشطة' : 'غير نشطة'}</p></article>))}</div></div>
  )
}
