// src/features/users/components/StatusBadge.tsx

/**
 * Small pill that shows the status of an account: a colored dot plus its label.
 *
 * Color is never the only signal: the label text is always shown too.
 * The label comes from USER_STATUS_LABELS so the wording lives in one place.
 */

import { USER_STATUS_LABELS } from '../config/userStatuses'
import type { UserStatus } from '../config/userStatuses'

interface StatusBadgeProps {
  status: UserStatus
  // Lets a parent add spacing or alignment without changing the badge itself.
  className?: string
}

// Full class names are written out so Tailwind can find them in the source.
// Record<UserStatus, string> makes the build fail if a new status has no colors.
const PILL_STYLES: Record<UserStatus, string> = {
  active: 'bg-jetak-success-soft text-green-800',
  suspended: 'bg-amber-100 text-amber-800',
  banned: 'bg-red-100 text-red-700',
}

const DOT_STYLES: Record<UserStatus, string> = {
  active: 'bg-jetak-success',
  suspended: 'bg-amber-500',
  banned: 'bg-red-500',
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  return (
    // shrink-0 + whitespace-nowrap: the badge keeps its shape even in a very narrow row.
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${PILL_STYLES[status]} ${className}`}
    >
      {/* Decorative: screen readers read the label text instead. */}
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[status]}`} />
      {USER_STATUS_LABELS[status]}
    </span>
  )
}