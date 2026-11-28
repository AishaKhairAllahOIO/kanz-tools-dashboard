export default function VariantsPage() {
  // const createVariant = useCreateVariant()
  // const updateVariant = useUpdateVariant()
  const variants = [
    { id: 'var-1', name: 'مثقاب 18V', insuranceAmount: '50000.00' },
    { id: 'var-2', name: 'منشار 2200W', insuranceAmount: '75000.00' },
  ]
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">المتغيرات</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة متغير</button></div>
      <div className="grid gap-4 md:grid-cols-2">{variants.map((variant) => (<article key={variant.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{variant.name}</h2><p className="mt-2 text-sm text-text-secondary" dir="ltr">التأمين: {variant.insuranceAmount} SYP</p><button type="button" className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm">تعديل</button></article>))}</div>
    </div>
  )
}
