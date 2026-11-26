// src/features/users/components/UserActivitySection.tsx

/**
 * Recent activity of a user: wallet transactions, hall bookings and bread subscriptions.
 * Every list can be missing or empty (the Backend only sends what is loaded), so each one
 * has its own "nothing yet" text. Money values arrive as strings and are shown as they are.
 */

import { CalendarDays, Receipt, Wheat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { UserActivityLog } from '../types/users.types'
import { formatDate, formatDateTime } from '../../../shared/utils/formatDate'

interface UserActivitySectionProps {
  activityLog: UserActivityLog
  className?: string
}

// "20:26:05" -> "20:26"
function formatTime(value: string): string {
  return value.slice(0, 5)
}

const ROW_STYLES =
  'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm'

function MiniPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-jetak-gray bg-jetak-gray-soft px-2.5 py-0.5 text-xs font-semibold capitalize text-jetak-navy">
      {children}
    </span>
  )
}

interface ActivityGroupProps {
  icon: LucideIcon
  title: string
  isEmpty: boolean
  emptyText: string
  children: ReactNode
}

function ActivityGroup({ icon: Icon, title, isEmpty, emptyText, children }: ActivityGroupProps) {
  return (
    <div>
      <h3 className="flex items-center gap-2 text-sm font-bold text-jetak-navy">
        <Icon size={18} aria-hidden="true" className="text-jetak-orange" />
        {title}
      </h3>

      {isEmpty ? (
        <p className="mt-2 text-sm text-jetak-navy-light">{emptyText}</p>
      ) : (
        <ul className="mt-1 divide-y divide-jetak-gray">{children}</ul>
      )}
    </div>
  )
}

export function UserActivitySection({ activityLog, className = '' }: UserActivitySectionProps) {
  const transactions = activityLog.recent_transactions ?? []
  const bookings = activityLog.recent_bookings ?? []
  const subscriptions = activityLog.bread_subscriptions ?? []

  return (
    <section
      aria-label="Recent activity"
      className={`flex flex-col gap-6 rounded-card border border-jetak-gray bg-white p-5 shadow-soft sm:p-6 ${className}`}
    >
      <h2 className="text-lg font-bold text-jetak-navy">Recent activity</h2>

      <ActivityGroup
        icon={Receipt}
        title="Wallet transactions"
        isEmpty={transactions.length === 0}
        emptyText="No transactions yet."
      >
        {transactions.map((transaction) => (
          <li key={transaction.id} className={ROW_STYLES}>
            <div className="min-w-0 flex-1">
              <p className="break-words font-semibold text-jetak-navy">
                {transaction.description ?? 'No description'}
              </p>
              <p className="text-xs text-jetak-navy-light">
                <span className="capitalize">{transaction.type}</span> ·{' '}
                {formatDateTime(transaction.created_at)}
              </p>
            </div>
            <p className="shrink-0 font-bold text-jetak-navy">{transaction.amount}</p>
          </li>
        ))}
      </ActivityGroup>

      <ActivityGroup
        icon={CalendarDays}
        title="Hall bookings"
        isEmpty={bookings.length === 0}
        emptyText="No bookings yet."
      >
        {bookings.map((booking) => (
          <li key={booking.id} className={ROW_STYLES}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-jetak-navy">Hall #{booking.hall_id}</p>
              <p className="text-xs text-jetak-navy-light">
                {formatDate(booking.booking_date)} · {formatTime(booking.start_time)} to{' '}
                {formatTime(booking.end_time)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <MiniPill>{booking.status}</MiniPill>
              <span className="font-bold text-jetak-navy">{booking.total_price}</span>
            </div>
          </li>
        ))}
      </ActivityGroup>

      <ActivityGroup
        icon={Wheat}
        title="Bread subscriptions"
        isEmpty={subscriptions.length === 0}
        emptyText="No subscriptions yet."
      >
        {subscriptions.map((subscription) => (
          <li key={subscription.id} className={ROW_STYLES}>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-jetak-navy">
                <span className="capitalize">{subscription.package_type}</span> ·{' '}
                {subscription.daily_quantity} per day
              </p>
              <p className="text-xs text-jetak-navy-light">
                {formatDate(subscription.start_date)} to {formatDate(subscription.end_date)}
              </p>
            </div>
            <MiniPill>{subscription.status}</MiniPill>
          </li>
        ))}
      </ActivityGroup>
    </section>
  )
}