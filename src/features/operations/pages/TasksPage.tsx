export default function TasksPage() {
  // const tasksQuery = useDeliveryTasks(status, taskType, page, 20)
  // const createTask = useCreateDeliveryTask()
  // const assignTask = useAssignDeliveryTask()
  const tasks = [
    { id: 'task-1', type: 'DELIVERY_TO_CLIENT', status: 'ASSIGNED', employee: 'أحمد محمد' },
    { id: 'task-2', type: 'RETURN_PICKUP', status: 'PENDING', employee: null },
  ]
  return (
    <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">مهام التوصيل</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة مهمة</button></div><div className="grid gap-4 md:grid-cols-2">{tasks.map((task) => (<article key={task.id} className="rounded-xl border border-border bg-surface p-5"><h2 className="font-bold">{task.type}</h2><p className="mt-2 text-sm text-text-secondary">الحالة: {task.status}</p><p className="text-sm text-text-secondary">الموظف: {task.employee ?? 'غير مسند'}</p>{!task.employee && <button type="button" className="mt-4 rounded-lg border border-border px-3 py-1.5 text-sm">إسناد</button>}</article>))}</div></div>
  )
}
