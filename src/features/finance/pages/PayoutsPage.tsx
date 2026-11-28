export default function PayoutsPage() {
  // const payoutsQuery = usePayouts(page, 20)
  // const updateStatus = useUpdatePayoutStatus()
  const payouts = [
    { id: 'pay-1', provider: 'ورشة الأمل للمعدات', amount: '850000.00', status: 'PENDING' },
    { id: 'pay-2', provider: 'تجهيزات البناء الحديثة', amount: '420000.00', status: 'APPROVED' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">المدفوعات</h1><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">المزوّد</th><th className="px-4 py-3">المبلغ</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجراء</th></tr></thead><tbody>{payouts.map((payout) => (<tr key={payout.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{payout.provider}</td><td className="px-4 py-3" dir="ltr">{payout.amount} SYP</td><td className="px-4 py-3">{payout.status}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm" disabled={payout.status === 'PAID'}>تحديث الحالة</button></td></tr>))}</tbody></table></div></div>
  )
}
