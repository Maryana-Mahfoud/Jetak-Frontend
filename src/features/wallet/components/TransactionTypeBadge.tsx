// src/features/wallet/components/TransactionTypeBadge.tsx

/**
 * Small pill that shows the type of a transaction: a direction icon plus its label.
 *
 * - The color follows the DIRECTION of the money (in or out), not the type itself:
 *   money coming in is green, money going out is soft orange with navy text.
 *   Red and amber are not used here because they already mean "Banned" and "Frozen"
 *   for an account status.
 * - Color is never the only signal: the icon and the label text are always shown too.
 * - A null type (a value this app does not know) is shown as "Unknown" with a dashed border,
 *   so one odd row never breaks a list.
 */

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import {
  TRANSACTION_DIRECTIONS,
  TRANSACTION_TYPE_LABELS,
} from '../config/transactionTypes'
import type { TransactionDirection, TransactionType } from '../config/transactionTypes'

interface TransactionTypeBadgeProps {
  // null means the Backend sent a type this app does not know.
  type: TransactionType | null
  // Lets a parent add spacing or alignment without changing the badge itself.
  className?: string
}

const BASE_STYLES =
  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold'

// Full class names are written out so Tailwind can find them in the source.
// Record<TransactionDirection, string> makes the build fail if a new direction has no colors.
const DIRECTION_STYLES: Record<TransactionDirection, string> = {
  credit: 'bg-jetak-success-soft text-green-800',
  debit: 'bg-jetak-orange-soft text-jetak-navy',
}

const UNKNOWN_STYLES = 'border border-dashed border-jetak-gray text-jetak-navy-light'

export function TransactionTypeBadge({ type, className = '' }: TransactionTypeBadgeProps) {
  if (type === null) {
    return <span className={`${BASE_STYLES} ${UNKNOWN_STYLES} ${className}`}>Unknown</span>
  }

  const direction = TRANSACTION_DIRECTIONS[type]
  const Icon = direction === 'credit' ? ArrowDownLeft : ArrowUpRight

  return (
    <span className={`${BASE_STYLES} ${DIRECTION_STYLES[direction]} ${className}`}>
      {/* Decorative: screen readers read the label text instead. */}
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
      {TRANSACTION_TYPE_LABELS[type]}
    </span>
  )
}