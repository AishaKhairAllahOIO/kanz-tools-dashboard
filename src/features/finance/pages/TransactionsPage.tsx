export default function TransactionsPage() {
  // لا يوجد endpoint للمعاملات في Swagger
  const transactions = [
    { id: 'tx-1', type: 'إيجار', amount: '+1,000,000 SYP', status: 'مكتمل' },
    { id: 'tx-2', type: 'عمولة المنصة', amount: '-150,000 SYP', status: 'مكتمل' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">المعاملات / سجل الحسابات</h1><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">النوع</th><th className="px-4 py-3">المبلغ</th><th className="px-4 py-3">الحالة</th></tr></thead><tbody>{transactions.map((transaction) => (<tr key={transaction.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{transaction.type}</td><td className="px-4 py-3" dir="ltr">{transaction.amount}</td><td className="px-4 py-3">{transaction.status}</td></tr>))}</tbody></table></div></div>
  )
}
