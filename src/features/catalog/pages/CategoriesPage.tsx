export default function CategoriesPage() {
  // const categoriesQuery = useCategories()
  // const createCategory = useCreateCategory()
  // const updateCategory = useUpdateCategory()
  const categories = [
    { id: 'cat-1', name: 'أدوات كهربائية', slug: 'power-tools', isActive: true },
    { id: 'cat-2', name: 'معدات البناء', slug: 'construction-equipment', isActive: true },
    { id: 'cat-3', name: 'أدوات الحدائق', slug: 'garden-tools', isActive: false },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-text-primary">التصنيفات</h1>
        <button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة تصنيف</button>
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <table className="w-full text-right">
          <thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الاسم</th><th className="px-4 py-3">المعرف النصي</th><th className="px-4 py-3">الحالة</th><th className="px-4 py-3">الإجراء</th></tr></thead>
          <tbody>{categories.map((category) => (
            <tr key={category.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{category.name}</td><td className="px-4 py-3" dir="ltr">{category.slug}</td><td className="px-4 py-3">{category.isActive ? 'نشط' : 'غير نشط'}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">تعديل</button></td></tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}
