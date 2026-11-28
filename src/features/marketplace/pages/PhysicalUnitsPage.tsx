export default function PhysicalUnitsPage() {
  // const unitsQuery = usePhysicalUnits(approvalStatus, providerId, page, 20)
  const units = [
    { id: 'unit-1', title: 'مثقاب بوش احترافي', status: 'PENDING_REVIEW', condition: 'GOOD', operational: 'ACTIVE' },
    { id: 'unit-2', title: 'منشار ديوالت', status: 'APPROVED', condition: 'EXCELLENT', operational: 'ACTIVE' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">الوحدات الفعلية</h1><div className="grid gap-4 md:grid-cols-2">{units.map((unit) => (<article key={unit.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{unit.title}</h2><div className="mt-3 space-y-1 text-sm text-text-secondary"><p>الموافقة: {unit.status}</p><p>الحالة: {unit.condition}</p><p>التشغيل: {unit.operational}</p></div></article>))}</div></div>
  )
}
