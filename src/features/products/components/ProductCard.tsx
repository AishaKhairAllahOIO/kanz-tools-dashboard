interface ProductCardProps {
  name: string
  price: number
  category: string
}

export default function ProductCard({ name, price, category }: ProductCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <h3 className="font-semibold text-gray-800 dark:text-white">{name}</h3>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{category}</p>
      <p className="mt-2 text-lg font-bold text-blue-600">${price.toFixed(2)}</p>
    </div>
  )
}
