export default function OrdersPage() {
  // لا يوجد endpoint للطلبات في Swagger
  const orders = [
    { id: 'order-1', customer: 'محمد أحمد', status: 'CONFIRMED', total: '125000.00' },
    { id: 'order-2', customer: 'ليلى حسن', status: 'RETURN_PENDING', total: '86000.00' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">الطلبات</h1><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الطلب</th><th className="px-4 py-3">العميل</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجمالي</th></tr></thead><tbody>{orders.map((order) => (<tr key={order.id} className="border-t border-border"><td className="px-4 py-3 font-medium" dir="ltr">{order.id}</td><td className="px-4 py-3">{order.customer}</td><td className="px-4 py-3">{order.status}</td><td className="px-4 py-3" dir="ltr">{order.total} SYP</td></tr>))}</tbody></table></div></div>
  )
}
