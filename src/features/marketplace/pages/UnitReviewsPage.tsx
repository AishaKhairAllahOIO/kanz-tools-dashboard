export default function UnitReviewsPage() {
  // const unitsQuery = usePhysicalUnits('PENDING_REVIEW', undefined, page, 20)
  // const decideUnit = useDecidePhysicalUnit()
  const units = [
    { id: 'unit-1', title: 'مثقاب بوش احترافي', variant: 'مثقاب 18V' },
    { id: 'unit-3', title: 'مولد كهرباء صغير', variant: 'مولد 3000W' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">مراجعات الوحدات</h1><div className="grid gap-4 md:grid-cols-2">{units.map((unit) => (<article key={unit.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{unit.title}</h2><p className="mt-1 text-sm text-text-secondary">المتغير: {unit.variant}</p><button type="button" className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm">مراجعة الوحدة</button></article>))}</div></div>
  )
}
