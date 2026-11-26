// src/features/wallet/components/TransactionList.tsx

/**
 * A list of transactions as cards (TransactionItem), used by both transaction screens.
 *
 * It only arranges the rows: loading, empty and error states belong to the page.
 * It never knows a route: when `getTransactionPath` is given, each card becomes a link
 * to the path the page builds for it. Without it the rows are plain, non-clickable cards
 * (the "my transactions" list, because a normal user has no details endpoint).
 *
 * One column on phones; two columns from 640px unless `singleColumn` is set.
 * `grid-cols-1` (not just "grid") + `min-w-0` on each item let the column shrink,
 * so a long description can never push the page wider than the screen.
 */

import { TransactionItem } from './TransactionItem'
import type { TransactionRowData } from './TransactionItem'

interface TransactionListProps {
  transactions: TransactionRowData[]
  // Shows the name of the wallet owner on each row (admin list only).
  showUser?: boolean
  // Builds the details path of one transaction. Leave it out for non-clickable rows.
  getTransactionPath?: (id: number) => string
  // Keeps one column on every screen size (for a narrow page such as "My wallet").
  singleColumn?: boolean
  className?: string
}

export function TransactionList({
  transactions,
  showUser = false,
  getTransactionPath,
  singleColumn = false,
  className = '',
}: TransactionListProps) {
  const columns = singleColumn ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'

  return (
    <ul aria-label="Transactions" className={`grid ${columns} gap-3 ${className}`}>
      {transactions.map((transaction) => (
        <li key={transaction.id} className="min-w-0">
          <TransactionItem
            transaction={transaction}
            showUser={showUser}
            to={getTransactionPath?.(transaction.id)}
          />
        </li>
      ))}
    </ul>
  )
}