export default function EmployeesPage() {
  // const employeesQuery = useEmployees(page, 20)
  // const createEmployee = useCreateEmployee()
  // const updateEmployee = useUpdateEmployee()
  const employees = [
    { id: 'emp-1', name: 'أحمد محمد', phone: '+963944111111', type: 'DELIVERY', status: 'ACTIVE' },
    { id: 'emp-2', name: 'سارة خالد', phone: '+963944222222', type: 'ADMINISTRATION', status: 'ACTIVE' },
  ]
  return (
    <div className="space-y-6"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">الموظفون</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة موظف</button></div><div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الموظف</th><th className="px-4 py-3">النوع</th><th className="px-4 py-3">الهاتف</th><th className="px-4 py-3">الإجراء</th></tr></thead><tbody>{employees.map((employee) => (<tr key={employee.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{employee.name}</td><td className="px-4 py-3">{employee.type}</td><td className="px-4 py-3" dir="ltr">{employee.phone}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">تعديل</button></td></tr>))}</tbody></table></div></div>
  )
}
