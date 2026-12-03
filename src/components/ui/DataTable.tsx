import { memo, type ReactNode } from 'react'
import { DatabaseSearch } from '@icon-park/react'
import { AppIcon } from '@/components/ui/AppIcon'
import LoadingSpinner from '@/components/ui/LoadingSpinner'

export interface DataTableColumn<Row> {
  key: string
  header: string
  render: (row: Row) => ReactNode
  className?: string
}

interface DataTableProps<Row> {
  columns: DataTableColumn<Row>[]
  rows: Row[]
  getRowKey: (row: Row) => string
  emptyMessage: string
  isLoading?: boolean
  onRowClick?: (row: Row) => void
  getRowLabel?: (row: Row) => string
}

// memo prevents re-renders when parent state changes but props haven't.
// Columns must be stable references (useMemo in callers) for this to take effect.
function DataTableInner<Row>({
  columns,
  rows,
  getRowKey,
  emptyMessage,
  isLoading = false,
  onRowClick,
  getRowLabel,
}: DataTableProps<Row>) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lg shadow-black/5"
      >
        <LoadingSpinner
          label="جارٍ تحميل البيانات..."
          className="min-h-[calc(100dvh-14rem)]"
        />
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-lg shadow-black/5">
      <div className="overflow-x-auto scrollbar-thin">
        <table
          className="w-full min-w-[640px] border-separate border-spacing-0 text-right"
        >
          <thead className="bg-secondary text-xs font-semibold tracking-wide text-text-primary">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`whitespace-nowrap border-b-2 border-primary/40 bg-secondary px-5 py-4 text-center font-semibold ${column.className ?? ''}`}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-5 py-14 text-center text-text-secondary"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface-muted text-text-muted">
                      <AppIcon icon={DatabaseSearch} size={23} />
                    </span>
                    <span className="mt-3 font-semibold text-text-primary">
                      {emptyMessage}
                    </span>
                    <span className="mt-1 text-xs text-text-muted">
                      ستظهر النتائج هنا عند توفرها.
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  role={onRowClick ? 'link' : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  aria-label={onRowClick ? getRowLabel?.(row) : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.key === 'Enter') {
                            event.preventDefault()
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                  className={`group text-text-primary transition-colors odd:bg-canvas/10 hover:bg-surface-muted/70 ${
                    onRowClick
                      ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary'
                      : ''
                  }`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`border-b border-border/60 px-5 py-4 text-center transition-colors first:border-s-2 first:border-s-transparent group-hover:first:border-s-primary ${column.className ?? ''}`}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// React.memo doesn't support generics directly; cast back to preserve the
// generic signature for callers while still getting the memoization benefit.
const DataTable = memo(DataTableInner) as typeof DataTableInner
export default DataTable
