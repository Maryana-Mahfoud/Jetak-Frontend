// src/features/users/components/UserCard.tsx

/**
 * One user in the users list on mobile and tablet screens.
 *
 * The whole card is clickable, but only the user's name is the real link
 * ("stretched link"): an invisible layer grows from the link to cover the card.
 * Screen readers therefore announce just the name as the link, instead of one
 * long sentence with the email, the role and the status.
 *
 * Long emails are cut with an ellipsis: the text column has `min-w-0`, which lets
 * a flex child shrink below its content size. Without it the card would grow wider
 * than the screen.
 */

import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { ManagedUser } from '../types/users.types'
import { RoleBadge } from './RoleBadge'
import { StatusBadge } from './StatusBadge'
import { UserAvatar } from './UserAvatar'

interface UserCardProps {
  user: ManagedUser
  // The details page of this user. The page builds it, so this card knows no route.
  to: string
  className?: string
}

export function UserCard({ user, to, className = '' }: UserCardProps) {
  return (
    // "relative" is the anchor of the stretched link. The focus ring is drawn around the
    // whole card (not just the name) when the inner link is focused with the keyboard.
    <div
      className={`relative flex items-center gap-3 rounded-card border border-jetak-gray bg-white p-4 shadow-soft transition duration-200 ease-out has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-jetak-orange hover:-translate-y-0.5 hover:border-jetak-orange/40 active:scale-[0.99] ${className}`}
    >
      <UserAvatar name={user.name} />

      {/* min-w-0 + flex-1: the text column may shrink, so truncate can really cut long text. */}
      <div className="min-w-0 flex-1">
        <Link
          to={to}
          className="block truncate font-bold text-jetak-navy after:absolute after:inset-0 after:rounded-card focus-visible:outline-none"
        >
          {user.name}
        </Link>

        <p title={user.email} className="truncate text-sm text-jetak-navy-light">
          {user.email}
        </p>

        {/* flex-wrap: on a very narrow screen the second badge moves to the next line. */}
        <div className="mt-2 flex flex-wrap gap-2">
          <RoleBadge role={user.role} />
          <StatusBadge status={user.status} />
        </div>
      </div>

      <ChevronRight
        size={20}
        aria-hidden="true"
        className="shrink-0 text-jetak-navy-light rtl:rotate-180"
      />
    </div>
  )
}