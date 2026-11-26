import { useParams } from 'react-router'

export default function OrderDetailsPage() {
  const { orderId } = useParams()
  return (
    <div>
      <h1 className="text-2xl font-semibold text-gray-800 dark:text-white">Order #{orderId}</h1>
      <p className="mt-2 text-gray-500 dark:text-gray-400">Order details and tracking.</p>
    </div>
  )
}
