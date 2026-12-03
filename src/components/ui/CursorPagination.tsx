interface CursorPaginationProps {
  currentPage: number
  hasPreviousPage: boolean
  hasNextPage: boolean
  isLoading: boolean
  onPreviousPage: () => void
  onNextPage: () => void
}

const buttonClassName =
  'rounded-lg border border-border px-3 py-2 text-sm font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50'

export default function CursorPagination({
  currentPage,
  hasPreviousPage,
  hasNextPage,
  isLoading,
  onPreviousPage,
  onNextPage,
}: CursorPaginationProps) {
  if (!hasPreviousPage && !hasNextPage) return null

  return (
    <nav
      aria-label="التنقل بين صفحات النتائج"
      className="flex items-center justify-between gap-4"
    >
      <p className="text-sm text-text-secondary">الصفحة {currentPage}</p>
      <div className="flex gap-2">
        {hasPreviousPage && (
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={isLoading}
            className={buttonClassName}
          >
            السابق
          </button>
        )}
        {hasNextPage && (
          <button
            type="button"
            onClick={onNextPage}
            disabled={isLoading}
            className={buttonClassName}
          >
            التالي
          </button>
        )}
      </div>
    </nav>
  )
}
