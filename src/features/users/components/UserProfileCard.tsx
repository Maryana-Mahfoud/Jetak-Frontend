// src/features/users/components/UserProfileCard.tsx

/**
 * Orange profile card at the top of the user details: avatar, name, email, role and status.
 * Text is navy on the orange background (white on orange has too little contrast for small text).
 */

import type { ManagedUserDetails } from '../types/users.types'
import { RoleBadge } from './RoleBadge'
import { StatusBadge } from './StatusBadge'
import { UserAvatar } from './UserAvatar'

interface UserProfileCardProps {
  details: ManagedUserDetails
  className?: string
}

export function UserProfileCard({ details, className = '' }: UserProfileCardProps) {
  return (
    <section
      aria-label="Profile"
      className={`flex flex-col items-center gap-3 rounded-card bg-linear-to-br from-jetak-orange to-jetak-orange-dark p-6 text-center text-jetak-navy shadow-soft ${className}`}
    >
      <UserAvatar name={details.name} size="lg" tone="navy" />

      {/* min-w-0 + max-w-full: a very long name or email wraps instead of widening the card. */}
      <div className="min-w-0 max-w-full">
        <h2 className="break-words text-2xl font-extrabold">{details.name}</h2>
        <p className="mt-1 break-all text-sm font-medium">{details.email}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <RoleBadge role={details.role} />
        <StatusBadge status={details.status} />
      </div>
    </section>
  )
}