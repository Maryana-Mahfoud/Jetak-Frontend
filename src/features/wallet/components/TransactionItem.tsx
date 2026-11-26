// src/features/wallet/components/TransactionItem.tsx

/**
 * One transaction in a list, as a card (same look as UserCard).
 *
 * Two modes with the same component:
 * - Plain row (my transactions): no link and no owner name.
 * - Admin row: `showUser` adds the name of the wallet owner, and `to` makes the whole card
 *   clickable (only the title is the real link, a "stretched link", so screen readers
 *   announce one short link instead of a long sentence).
 *
 * The amount carries its sign and color from the DIRECTION of the transaction:
 * money in is green with "+", money out is navy with "−". A transaction of an unknown type
 * shows the amount with no sign, because we cannot tell the direction.
 *
 * Long text is cut with an ellipsis: the text column has `min-w-0`, which lets a flex child
 * shrink below its content size. Without it the card would grow wider than the screen.
 */

import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { TRANSACTION_DIRECTIONS } from '../config/transactionTypes'
import type {
  AdminTransaction,
  MyTransaction,
  TransactionUserSummary,
} from '../types/wallet.types'
import { formatSignedMoney } from '../utils/formatMoney'
import { TransactionTypeBadge } from './TransactionTypeBadge'

// The part shared by MyTransaction and AdminTransaction, so one component serves both lists.
// `user` exists only in the admin list, and it can be missing there too.
export type TransactionRowData = Pick<
  MyTransaction | AdminTransaction,
  'id' | 'type' | 'amount' | 'description' | 'created_at'
> & { user?: TransactionUserSummary }

interface TransactionItemProps {
  transaction: TransactionRowData
  // Shows the name of the wallet owner (admin list only).
  showUser?: boolean
  // The details page of this transaction. The page builds it, so this card knows no route.
  // Without it the card is a plain, non-clickable row.
  to?: string
  className?: string
}

const CARD_STYLES =
  'relative flex items-center gap-3 rounded-card border border-jetak-gray bg-white p-4 shadow-soft'

// Only a clickable card reacts to hover, press and keyboard focus.
// The focus ring is drawn around the whole card when the inner link is focused.
const CLICKABLE_STYLES =
  'transition duration-200 ease-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-jetak-orange hover:-translate-y-0.5 hover:border-jetak-orange/40 active:scale-[0.99]'

export function TransactionItem({
  transaction,
  showUser = false,
  to,
  className = '',
}: TransactionItemProps) {
  const direction = transaction.type === null ? null : TRANSACTION_DIRECTIONS[transaction.type]
  const amountColor = direction === 'credit' ? 'text-green-700' : 'text-jetak-navy'

  const title = transaction.description ?? 'No description'
  const hasDate = transaction.created_at !== null

  return (
    <div className={`${CARD_STYLES} ${to !== undefined ? CLICKABLE_STYLES : ''} ${className}`}>
      {/* min-w-0 + flex-1: the text column may shrink, so truncate can really cut long text. */}
      <div className="min-w-0 flex-1">
        {to !== undefined ? (
          <Link
            to={to}
            title={title}
            className="block truncate font-bold text-jetak-navy after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
          >
            {/* The description can repeat across many rows, so the number tells them apart. */}
            <span className="sr-only">Transaction {transaction.id}: </span>
            {title}
          </Link>
        ) : (
          <p title={title} className="truncate font-bold text-jetak-navy">
            {title}
          </p>
        )}

        {showUser && (
          <p className="truncate text-sm text-jetak-navy-light">
            {transaction.user?.name ?? 'User unavailable'}
          </p>
        )}

        {/* flex-wrap: on a very narrow screen the date moves to the next line. */}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <TransactionTypeBadge type={transaction.type} />
          {hasDate ? (
            <time dateTime={transaction.created_at ?? undefined} className="text-xs text-jetak-navy-light">
              {formatDateTime(transaction.created_at)}
            </time>
          ) : (
            <span className="text-xs text-jetak-navy-light">—</span>
          )}
        </div>
      </div>

      {/* shrink-0 + whitespace-nowrap: the amount keeps its shape even in a very narrow row. */}
      <p className={`shrink-0 whitespace-nowrap text-base font-bold tabular-nums ${amountColor}`}>
        {formatSignedMoney(transaction.amount, direction)}
      </p>

      {to !== undefined && (
        <ChevronRight
          size={20}
          aria-hidden="true"
          className="shrink-0 text-jetak-navy-light rtl:rotate-180"
        />
      )}
    </div>
  )
}