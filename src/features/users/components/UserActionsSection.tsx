// src/features/users/components/UserActionsSection.tsx

/**
 * "Manage account" card: promote to Delivery, change status, delete.
 * It only reports the chosen action: the page opens the confirmation dialog.
 *
 * The buttons are hidden for your own account and for Super Admin accounts.
 * This is a UX convenience only: the real protection must be in the Backend.
 */

import { Ban, Bike, ShieldCheck, Snowflake, Trash2, UserCheck } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import { ROLES } from '../../auth/config/roles'
import { Button } from '../../../shared/components/Button'
import { USER_STATUSES, USER_STATUS_ACTION_LABELS } from '../config/userStatuses'
import type { UserStatus } from '../config/userStatuses'
import type { UserAction } from '../hooks/useUserActions'
import type { ManagedUserDetails } from '../types/users.types'

interface UserActionsSectionProps {
  details: ManagedUserDetails
  // The logged-in admin, so they cannot act on their own account.
  currentUserId: number | null
  onRequest: (action: UserAction) => void
  className?: string
}

interface StatusActionConfig {
  status: UserStatus
  icon: LucideIcon
  variant: 'secondary' | 'danger'
}

const STATUS_ACTIONS: readonly StatusActionConfig[] = [
  { status: USER_STATUSES.active, icon: UserCheck, variant: 'secondary' },
  { status: USER_STATUSES.suspended, icon: Snowflake, variant: 'secondary' },
  { status: USER_STATUSES.banned, icon: Ban, variant: 'danger' },
]

export function UserActionsSection({
  details,
  currentUserId,
  onRequest,
  className = '',
}: UserActionsSectionProps) {
  const titleId = useId()

  const isSelf = currentUserId !== null && details.id === currentUserId
  const isSuperAdmin = details.role === ROLES.superAdmin
  const canPromote = details.role === ROLES.student

  let protectedMessage: string | null = null
  if (isSelf) protectedMessage = 'You cannot change or delete your own account from here.'
  else if (isSuperAdmin) protectedMessage = 'Super Admin accounts cannot be changed from here.'

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-card border border-jetak-gray bg-white p-5 shadow-soft sm:p-6 ${className}`}
    >
      <h2 id={titleId} className="flex items-center gap-2 text-lg font-bold text-jetak-navy">
        <ShieldCheck size={20} aria-hidden="true" className="text-jetak-orange" />
        Manage account
      </h2>

      {protectedMessage !== null ? (
        <p className="mt-3 text-sm text-jetak-navy-light">{protectedMessage}</p>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {canPromote && (
              <Button className="w-full sm:w-auto" onClick={() => onRequest({ type: 'promote' })}>
                <Bike size={18} aria-hidden="true" />
                Promote to Delivery
              </Button>
            )}

            {/* Only the statuses the account does not already have. */}
            {STATUS_ACTIONS.filter(({ status }) => status !== details.status).map(
              ({ status, icon: Icon, variant }) => (
                <Button
                  key={status}
                  variant={variant}
                  className="w-full sm:w-auto"
                  onClick={() => onRequest({ type: 'status', status })}
                >
                  <Icon size={18} aria-hidden="true" />
                  {USER_STATUS_ACTION_LABELS[status]}
                </Button>
              ),
            )}
          </div>

          <div className="border-t border-jetak-gray pt-4">
            <p className="mb-3 text-sm text-jetak-navy-light">
              Deleting an account is permanent and cannot be undone.
            </p>
            <Button
              variant="danger"
              className="w-full sm:w-auto"
              onClick={() => onRequest({ type: 'delete' })}
            >
              <Trash2 size={18} aria-hidden="true" />
              Delete account
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}