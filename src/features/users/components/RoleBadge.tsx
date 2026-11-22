// src/features/users/components/RoleBadge.tsx

/**
 * Small pill that shows the role of a user.
 *
 * It is deliberately neutral (no bright color) so it does not compete with the
 * StatusBadge, which is the one that carries color.
 * A null role (unknown or missing) is shown as "Unknown" with a dashed border.
 */

import type { UserRole } from '../../auth/config/roles'

interface RoleBadgeProps {
  // null means the Backend sent no role, or a role this app does not know.
  role: UserRole | null
  // Lets a parent add spacing or alignment without changing the badge itself.
  className?: string
}

const BASE_STYLES =
  'inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold'

// Role values already read well as labels (for example "Store Admin"), so they are shown as they are.
const KNOWN_STYLES = 'border border-jetak-gray bg-jetak-gray-soft text-jetak-navy'
const UNKNOWN_STYLES = 'border border-dashed border-jetak-gray text-jetak-navy-light'

export function RoleBadge({ role, className = '' }: RoleBadgeProps) {
  const styles = role === null ? UNKNOWN_STYLES : KNOWN_STYLES

  return <span className={`${BASE_STYLES} ${styles} ${className}`}>{role ?? 'Unknown'}</span>
}