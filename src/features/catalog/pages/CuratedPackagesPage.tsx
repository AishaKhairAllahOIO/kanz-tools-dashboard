export default function CuratedPackagesPage() {
  // const packagesQuery = usePackages(page, 20)
  // const packageQuery = usePackage(selectedPackageId)
  // const createPackage = useCreatePackage()
  // const updatePackage = useUpdatePackage()
  const packages = [
    { id: 'pkg-1', name: 'باقة الورشة الصغيرة', description: 'مثقاب ومنشار وأدوات يدوية', supportsTechnician: true },
    { id: 'pkg-2', name: 'باقة البناء', description: 'معدات إنجاز أعمال البناء', supportsTechnician: false },
  ]
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">الباقات المنسقة</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة باقة</button></div>
      <div className="grid gap-4 md:grid-cols-2">{packages.map((item) => (<article key={item.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{item.name}</h2><p className="mt-2 text-sm text-text-secondary">{item.description}</p><p className="mt-2 text-sm">دعم الفني: {item.supportsTechnician ? 'نعم' : 'لا'}</p><div className="mt-4 flex gap-2"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">التفاصيل</button><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">تعديل</button></div></article>))}</div>
    </div>
  )
}
