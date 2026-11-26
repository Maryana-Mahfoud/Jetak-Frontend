
// src/features/users/components/UsersTable.tsx

/**
 * Users table for wide screens (the page shows it from 1024px; below that it shows cards).
 *
 * Layout decisions:
 * - `table-fixed` + <colgroup>: column widths come from percentages, not from the content,
 *   so one very long email can never stretch the table. Long text is cut with an ellipsis.
 * - The table sits in an `overflow-x-auto` box with a minimum width: if there is ever too
 *   little room, the table scrolls inside its own box and the page never scrolls sideways.
 * - Each row is clickable through a "stretched link" on the name (same pattern as UserCard).
 */

import { Link } from 'react-router'
import type { ManagedUser } from '../types/users.types'
import { RoleBadge } from './RoleBadge'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../../../shared/utils/formatDate'

interface UsersTableProps {
  users: readonly ManagedUser[]
  // The details page of a user. The page builds it, so this table knows no route.
  getUserPath: (id: number) => string
  className?: string
}



const HEADER_CELL_STYLES =
  'px-4 py-3 text-start text-xs font-semibold uppercase tracking-wide text-jetak-navy-light'

// "truncate" cuts long text with an ellipsis instead of widening the column.
const BODY_CELL_STYLES = 'px-4 py-3 text-sm text-jetak-navy-light'

export function UsersTable({ users, getUserPath, className = '' }: UsersTableProps) {
  return (
    <div
      className={`overflow-x-auto rounded-card border border-jetak-gray bg-white shadow-soft ${className}`}
    >
      <table className="w-full min-w-176 table-fixed">
        {/* Visible only to screen readers: tells what this table is. */}
        <caption className="sr-only">Users</caption>

        {/* Column widths (they add up to 100%). */}
        <colgroup>
          <col className="w-[32%]" />
          <col className="w-[18%]" />
          <col className="w-[17%]" />
          <col className="w-[15%]" />
          <col className="w-[18%]" />
        </colgroup>

        <thead className="border-b border-jetak-gray bg-jetak-gray-soft">
          <tr>
            <th scope="col" className={HEADER_CELL_STYLES}>
              User
            </th>
            <th scope="col" className={HEADER_CELL_STYLES}>
              Phone
            </th>
            <th scope="col" className={HEADER_CELL_STYLES}>
              Role
            </th>
            <th scope="col" className={HEADER_CELL_STYLES}>
              Status
            </th>
            <th scope="col" className={HEADER_CELL_STYLES}>
              Joined
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-jetak-gray">
          {users.map((user) => (
            // "relative" is the anchor of the stretched link below. The focus style
            // is drawn on the whole row when the inner link is focused with the keyboard.
            <tr
              key={user.id}
              className="relative transition-colors duration-200 hover:bg-jetak-gray-soft has-[:focus-visible]:bg-jetak-orange-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-jetak-orange"
            >
              <td className="px-4 py-3">
                <Link
                  to={getUserPath(user.id)}
                  className="block truncate text-sm font-bold text-jetak-navy after:absolute after:inset-0 focus-visible:outline-none"
                >
                  {user.name}
                </Link>
                <p title={user.email} className="truncate text-sm text-jetak-navy-light">
                  {user.email}
                </p>
              </td>

              <td className={`${BODY_CELL_STYLES} truncate`}>{user.phone}</td>

              <td className="px-4 py-3">
                <RoleBadge role={user.role} />
              </td>

              <td className="px-4 py-3">
                <StatusBadge status={user.status} />
              </td>

              <td className={`${BODY_CELL_STYLES} truncate`}>
                <time dateTime={user.created_at}>{formatDate(user.created_at)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}