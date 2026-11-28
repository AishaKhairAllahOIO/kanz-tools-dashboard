export default function TechnicianPricingPage() {
  // لا يوجد endpoint لتسعير الفنيين في Swagger
  const pricing = [
    { service: 'زيارة كهرباء', fee: '25000.00 SYP' },
    { service: 'زيارة سباكة', fee: '30000.00 SYP' },
  ]
  return (
    <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">تسعير الفنيين</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">تعديل التسعير</button></div><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الخدمة</th><th className="px-4 py-3">الرسوم</th></tr></thead><tbody>{pricing.map((item) => (<tr key={item.service} className="border-t border-border"><td className="px-4 py-3 font-medium">{item.service}</td><td className="px-4 py-3" dir="ltr">{item.fee}</td></tr>))}</tbody></table></div></div>
  )
}
