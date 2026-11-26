// src/features/wallet/components/TransactionDetailsView.tsx

/**
 * The details of one transaction, shown as a receipt (Super Admin).
 *
 * Left: the receipt. A slip with the type, the amount (signed and colored by direction) and the
 * description at the top, a dashed tear line with a punched hole on each side, and a ledger
 * below: each row joins its label to its value with a dotted leader, like a printed receipt.
 * Right (below it on small screens): who owns the wallet, in a quiet flat section on purpose,
 * so the page is not a pile of identical cards.
 *
 * Only data the Backend really sent is shown. Missing parts (the wallet or the owner) are left
 * out or replaced by one short sentence. The wallet balance is the CURRENT one, and the text
 * says so. The account status is not shown here: the users screens own its wording ("Frozen"),
 * and the "View account" link leads there.
 *
 * The two holes are drawn in the page color (jetak-gray-soft), so this view must sit on a page
 * with that background, which is the app's default body color.
 *
 * The receipt "prints in" once when it appears (the only animation here).
 * The view fetches nothing and knows no route: the page passes `userPath`.
 */

import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { formatDateTime } from '../../../shared/utils/formatDate'
import { TRANSACTION_DIRECTIONS } from '../config/transactionTypes'
import type { TransactionDetails } from '../types/wallet.types'
import { formatMoney, formatSignedMoney } from '../utils/formatMoney'
import { TransactionTypeBadge } from './TransactionTypeBadge'

interface TransactionDetailsViewProps {
  details: TransactionDetails
  // The account page of the wallet owner. The page builds it; without it no link is shown.
  userPath?: string
  className?: string
}

// Residence numbers can be null (accounts without housing data). Zero is a real value.
function formatNumber(value: number | null): string {
  return value === null ? '—' : String(value)
}

interface LedgerRowProps {
  label: string
  children: ReactNode
}

/**
 * One line of a ledger: "label ........ value".
 * The dotted leader lives inside <dt> so the markup stays a valid description list.
 * min-w-0 + break-words: a long value wraps instead of widening the page.
 */
function LedgerRow({ label, children }: LedgerRowProps) {
  return (
    <div className="flex items-baseline gap-2 py-2 text-sm">
      <dt className="flex min-w-0 flex-1 items-baseline gap-2 text-jetak-navy-light">
        <span className="shrink-0">{label}</span>
        {/* Decorative leader. */}
        <span
          aria-hidden="true"
          className="h-px min-w-3 flex-1 translate-y-[-0.2em] border-b-2 border-dotted border-jetak-gray"
        />
      </dt>
      <dd className="min-w-0 max-w-[62%] break-words text-end font-semibold text-jetak-navy">
        {children}
      </dd>
    </div>
  )
}

export function TransactionDetailsView({
  details,
  userPath,
  className = '',
}: TransactionDetailsViewProps) {
  const direction = details.type === null ? null : TRANSACTION_DIRECTIONS[details.type]
  const amountColor = direction === 'credit' ? 'text-green-700' : 'text-jetak-navy'

  // "Last updated" is shown only when it adds something: a different time from the creation.
  const hasUpdate = details.updated_at !== null && details.updated_at !== details.created_at

  return (
    <div
      className={`grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start ${className}`}
    >
      {/* The receipt */}
      <section
        aria-label="Transaction receipt"
        className="animate-fade-up min-w-0 rounded-card bg-white shadow-soft"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <TransactionTypeBadge type={details.type} />
            <p className="text-sm font-semibold tabular-nums text-jetak-navy-light">
              #{details.id}
            </p>
          </div>

          <p
            className={`mt-6 break-words text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl ${amountColor}`}
          >
            {formatSignedMoney(details.amount, direction)}
          </p>

          <p
            className={`mt-3 break-words text-base ${details.description === null ? 'text-jetak-navy-light' : 'text-jetak-navy'}`}
          >
            {details.description ?? 'No description'}
          </p>
        </div>

        {/* Tear line: a dashed rule with a hole punched on each side. */}
        <div aria-hidden="true" className="relative">
          <div className="mx-6 border-t-2 border-dashed border-jetak-gray sm:mx-8" />
          <span className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-jetak-gray-soft" />
          <span className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-jetak-gray-soft" />
        </div>

        <div className="p-6 sm:p-8">
          <dl>
            <LedgerRow label="Date">{formatDateTime(details.created_at)}</LedgerRow>
            {hasUpdate && <LedgerRow label="Last updated">{formatDateTime(details.updated_at)}</LedgerRow>}
            {details.wallet !== undefined && (
              <>
                <LedgerRow label="Wallet">#{details.wallet.id}</LedgerRow>
                <LedgerRow label="Current balance">
                  {formatMoney(details.wallet.current_balance)}
                </LedgerRow>
              </>
            )}
          </dl>

          {details.wallet !== undefined && (
            <p className="mt-3 text-xs leading-5 text-jetak-navy-light">
              The balance is what the wallet holds now, not what it held at the time of this
              transaction.
            </p>
          )}
        </div>
      </section>

      {/* The wallet owner: flat and quiet on purpose. */}
      <section aria-label="Wallet owner" className="min-w-0">
        <h2 className="text-lg font-bold text-jetak-navy">Wallet owner</h2>

        {details.user === undefined ? (
          <p className="mt-2 text-sm text-jetak-navy-light">
            The owner of this wallet is not available.
          </p>
        ) : (
          <>
            <p className="mt-3 break-words text-xl font-bold text-jetak-navy">
              {details.user.name}
            </p>

            {userPath !== undefined && (
              <Link
                to={userPath}
                className="mt-1 inline-flex items-center gap-1 rounded text-sm font-semibold text-jetak-orange-dark hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange"
              >
                View account
                <ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
              </Link>
            )}

            <dl className="mt-3">
              <LedgerRow label="Email">
                <span className="break-all">{details.user.email}</span>
              </LedgerRow>
              <LedgerRow label="Phone">{details.user.phone}</LedgerRow>
              <LedgerRow label="Role">{details.user.role ?? 'Unknown'}</LedgerRow>
              <LedgerRow label="Building">{formatNumber(details.user.building_number)}</LedgerRow>
              <LedgerRow label="Room">{formatNumber(details.user.room_number)}</LedgerRow>
            </dl>
          </>
        )}
      </section>
    </div>
  )
}