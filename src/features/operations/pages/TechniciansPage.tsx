export default function TechniciansPage() {
  // const techniciansQuery = useTechnicians(isActive, page, 20)
  // const assignTechnician = useAssignTechnicianReservation()
  const technicians = [
    { id: 'tech-1', name: 'فني الكهرباء سامر', isActive: true },
    { id: 'tech-2', name: 'فني السباكة ماجد', isActive: true },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">الفنيون</h1><div className="grid gap-4 md:grid-cols-2">{technicians.map((technician) => (<article key={technician.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{technician.name}</h2><p className="mt-2 text-sm text-text-secondary">الحالة: {technician.isActive ? 'نشط' : 'غير نشط'}</p><button type="button" className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm">إسناد لحجز</button></article>))}</div></div>
  )
}
