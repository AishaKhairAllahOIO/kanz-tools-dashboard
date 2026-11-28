export default function DeliveryFeesPage() {
  // لا يوجد endpoint لرسوم التوصيل في Swagger
  const fees = [
    { zone: 'دمشق - الشمال', fee: '15000.00 SYP' },
    { zone: 'دمشق - الجنوب', fee: '18000.00 SYP' },
  ]
  return (
    <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">رسوم التوصيل</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">تعديل الرسوم</button></div><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">المنطقة</th><th className="px-4 py-3">الرسوم</th></tr></thead><tbody>{fees.map((fee) => (<tr key={fee.zone} className="border-t border-border"><td className="px-4 py-3 font-medium">{fee.zone}</td><td className="px-4 py-3" dir="ltr">{fee.fee}</td></tr>))}</tbody></table></div></div>
  )
}
