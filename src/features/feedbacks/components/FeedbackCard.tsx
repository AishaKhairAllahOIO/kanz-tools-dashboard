interface FeedbackCardProps {
  author: string
  message: string
  date: string
}

export default function FeedbackCard({ author, message, date }: FeedbackCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <p className="text-sm text-gray-700 dark:text-gray-300">{message}</p>
      <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
        <span>{author}</span>
        <span>{date}</span>
      </div>
    </div>
  )
}
