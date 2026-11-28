export default function ProductsPage() {
  // const productsQuery = useProducts(page, 20)
  // const createProduct = useCreateProduct()
  // const updateProduct = useUpdateProduct()
  const products = [
    { id: 'prod-1', name: 'مثقاب كهربائي', description: 'مثقاب احترافي للاستخدام اليومي' },
    { id: 'prod-2', name: 'منشار دائري', description: 'منشار بقوة عالية للخشب والمعادن' },
  ]
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-bold text-text-primary">المنتجات</h1><button type="button" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-text-inverse">إضافة منتج</button></div>
      <div className="overflow-hidden rounded-xl border border-border bg-surface"><table className="w-full text-right"><thead className="bg-surface-muted text-sm text-text-secondary"><tr><th className="px-4 py-3">الاسم</th><th className="px-4 py-3">الوصف</th><th className="px-4 py-3">الإجراء</th></tr></thead><tbody>{products.map((product) => (<tr key={product.id} className="border-t border-border"><td className="px-4 py-3 font-medium">{product.name}</td><td className="px-4 py-3 text-text-secondary">{product.description}</td><td className="px-4 py-3"><button type="button" className="rounded-lg border border-border px-3 py-1.5 text-sm">تعديل</button></td></tr>))}</tbody></table></div>
    </div>
  )
}
