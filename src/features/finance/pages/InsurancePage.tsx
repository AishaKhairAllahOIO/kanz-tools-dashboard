export default function InsurancePage() {
  // const reportQuery = useConditionReport(searchedReportId)
  const reports = [
    { id: 'report-1', grade: 'GOOD', decision: 'GOOD', orderItem: 'order-item-1' },
    { id: 'report-2', grade: 'DAMAGED', decision: 'NOT_GOOD', orderItem: 'order-item-2' },
  ]
  return (
    <div className="space-y-6"><h1 className="text-2xl font-bold text-text-primary">التأمين</h1><p className="rounded-lg border border-border bg-surface p-4 text-sm text-text-secondary">بيانات تجريبية من تقارير الحالة؛ لا تتوفر عمليات تأمين أو استرداد في Swagger.</p><div className="grid gap-4 md:grid-cols-2">{reports.map((report) => (<article key={report.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold" dir="ltr">{report.id}</h2><p className="mt-2 text-sm text-text-secondary">درجة الحالة: {report.grade}</p><p className="text-sm text-text-secondary">قرار التأمين: {report.decision}</p><p className="text-sm text-text-secondary" dir="ltr">عنصر الطلب: {report.orderItem}</p></article>))}</div></div>
  )
}
