// src/features/wallet/components/TransactionListSkeleton.tsx

/**
 * Grey placeholder cards shown during the very first load of a transaction list.
 * Same grid as TransactionList, so nothing jumps when the real rows arrive.
 */

interface TransactionListSkeletonProps {
  singleColumn?: boolean
  className?: string
}

export function TransactionListSkeleton({
  singleColumn = false,
  className = '',
}: TransactionListSkeletonProps) {
  const columns = singleColumn ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'

  return (
    // grid-cols-1 (not just "grid"): the column may shrink, so nothing can push the page wider.
    <div role="status" className={`grid ${columns} gap-3 ${className}`}>
      <span className="sr-only">Loading transactions</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-3 rounded-card border border-jetak-gray bg-white p-4 shadow-soft"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-jetak-gray" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-jetak-gray" />
          </div>
          <div className="h-5 w-16 shrink-0 animate-pulse rounded bg-jetak-gray" />
        </div>
      ))}
    </div>
  )
}