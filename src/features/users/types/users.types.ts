// src/features/users/types/users.types.ts

/**
 * Types for the User Management feature (Super Admin).
 *
 * Field names match the Laravel Backend exactly (snake_case) and were taken
 * from the documented examples and the Backend source code.
 *
 * Two shapes exist for each user, like ApiUser / AuthUser in the auth feature:
 * - Api*  : the raw shape sent by the Backend. `status` and `role` are plain
 *           strings because they are not validated yet.
 * - the other one: what the app keeps after the service has validated them.
 *
 * Pagination types are intentionally NOT here yet: the list response does not
 * include page data until the Backend team confirms its final shape.
 */

import type { UserRole, ROLES } from '../../auth/config/roles'
import type { UserStatus } from '../config/userStatuses'

/* -------------------------------------------------------------------------- */
/* User shape used in lists and returned by create / promote / status         */
/* -------------------------------------------------------------------------- */

// Raw user as sent by the Backend (AdminUserResource).
export interface ApiManagedUser {
  id: number
  name: string
  email: string
  phone: string
  status: string
  // Residence is null for accounts created by an admin (no housing data).
  building_number: number | null
  floor: number | null
  room_number: number | null
  // A user can have no role, so this can be null.
  role: string | null
  created_at: string
}

// Validated user kept by the app.
export interface ManagedUser extends Omit<ApiManagedUser, 'status' | 'role'> {
  status: UserStatus
  // null means the Backend sent no role or a role this app does not know.
  role: UserRole | null
}

/* -------------------------------------------------------------------------- */
/* User details (GET /SuperAdmin/users/{id})                                  */
/* -------------------------------------------------------------------------- */

export interface UserResidence {
  building_number: number | null
  floor: number | null
  room_number: number | null
}

export interface UserWallet {
  id: number
  // A number here, unlike the money strings below.
  balance: number
}

// Money fields (`amount`) arrive as strings such as "22.00".
export interface ApiWalletTransaction {
  id: number
  wallet_id: number
  amount: string
  type: string
  description: string | null
  created_at: string | null
  updated_at: string | null
}

export interface ApiBooking {
  id: number
  student_id: number
  hall_id: number
  booking_date: string
  start_time: string
  end_time: string
  // A string such as "33.00".
  total_price: string
  status: string
  created_at: string | null
  updated_at: string | null
}

export interface ApiBreadSubscription {
  id: number
  student_id: number
  package_type: string
  start_date: string
  end_date: string
  status: string
  daily_quantity: number
  created_at: string | null
  updated_at: string | null
}

// Every key below can be missing: the Backend adds it only when the relation is loaded.
export interface UserActivityLog {
  recent_transactions?: ApiWalletTransaction[]
  recent_bookings?: ApiBooking[]
  bread_subscriptions?: ApiBreadSubscription[]
}

// Raw details as sent by the Backend (UserDetailsResource).
export interface ApiUserDetails {
  id: number
  name: string
  email: string
  phone: string
  status: string
  email_verified_at: string | null
  residence: UserResidence
  role: string | null
  wallet?: UserWallet | null
  activity_log: UserActivityLog
  created_at: string
  updated_at: string
}

// Validated details kept by the app.
export interface ManagedUserDetails extends Omit<ApiUserDetails, 'status' | 'role'> {
  status: UserStatus
  role: UserRole | null
}

/* -------------------------------------------------------------------------- */
/* Requests                                                                   */
/* -------------------------------------------------------------------------- */

// The only roles the Backend accepts when an admin creates an account.
export type CreatableUserRole =
  | typeof ROLES.storeAdmin
  | typeof ROLES.hallAdmin
  | typeof ROLES.deliveryRepresentative

// POST /SuperAdmin/users
export interface CreateUserRequest {
  name: string
  email: string
  phone: string
  password: string
  role: CreatableUserRole
  // Optional: the Backend defaults to 'active'.
  status?: UserStatus
}

// PATCH /SuperAdmin/users/{id}/status
export interface UpdateUserStatusRequest {
  status: UserStatus
}

/* -------------------------------------------------------------------------- */
/* List filters (query parameters of GET /SuperAdmin/users)                   */
/* -------------------------------------------------------------------------- */

// Sort fields accepted by the Backend.
export type UserSortField = 'id' | 'name' | 'created_at'

export type SortDirection = 'asc' | 'desc'

// Every field is optional: only the filters the user actually chose are sent.
export interface UsersFilters {
  // The Backend searches name, email and phone (partial match). Not the id.
  search?: string
  // Must be a role name that exists in the Backend, otherwise it answers 422.
  role?: UserRole
  status?: UserStatus
  // Backend limits: 1 to 100, default 10.
  per_page?: number
  // Page number, starting at 1. Laravel reads `page` from the query string on its own.
  page?: number
  sort_by?: UserSortField
  sort_dir?: SortDirection
}