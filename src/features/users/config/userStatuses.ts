// src/features/users/config/userStatuses.ts

/**
 * Single source of truth for account statuses used by User Management.
 *
 * Each value is the exact string the Backend stores and accepts
 * (confirmed from its migration and request validation).
 * Note: the Backend calls the "frozen" state `suspended`.
 */

export const USER_STATUSES = {
  active: 'active',
  suspended: 'suspended',
  banned: 'banned',
} as const

// Union of the status strings above: 'active' | 'suspended' | 'banned'
export type UserStatus = (typeof USER_STATUSES)[keyof typeof USER_STATUSES]

const KNOWN_STATUSES: readonly string[] = Object.values(USER_STATUSES)

// Checks at runtime that a value from the Backend is a status this app supports.
export function isUserStatus(value: unknown): value is UserStatus {
  return typeof value === 'string' && KNOWN_STATUSES.includes(value)
}

// Text shown for the CURRENT state of an account (badges, tables).
// Record<UserStatus, string> makes the build fail if a new status has no label.
export const USER_STATUS_LABELS: Record<UserStatus, string> = {
  active: 'Active',
  suspended: 'Frozen',
  banned: 'Banned',
}

// Text shown on the ACTION buttons that move an account to a status.
export const USER_STATUS_ACTION_LABELS: Record<UserStatus, string> = {
  active: 'Activate',
  suspended: 'Freeze',
  banned: 'Ban',
}

// Statuses offered when creating an account. This is a UI decision:
// the Backend also accepts 'banned', but creating an already-banned account makes no sense.
export const CREATABLE_STATUSES: readonly UserStatus[] = [
  USER_STATUSES.active,
  USER_STATUSES.suspended,
]