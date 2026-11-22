// src/features/users/api/usersService.ts

/**
 * User Management service (Super Admin): one function per Backend endpoint.
 *
 * It calls apiClient, unwraps the `{ status, message, data }` envelope and
 * returns clean, validated data. It has no dependency on React and never
 * touches the token storage.
 */

import { apiClient } from '../../../core/api/apiClient'
import { ApiError } from '../../../core/api/apiError'
import type { ApiResponse } from '../../../core/api/types'
import { isKnownRole } from '../../auth/config/roles'
import type { UserRole } from '../../auth/config/roles'
import { isUserStatus } from '../config/userStatuses'
import type { UserStatus } from '../config/userStatuses'
import type {
  ApiManagedUser,
  ApiUserDetails,
  CreateUserRequest,
  ManagedUser,
  ManagedUserDetails,
  UpdateUserStatusRequest,
  UsersFilters,
} from '../types/users.types'
import { buildUsersQuery } from '../utils/buildUsersQuery'

// The Backend path is /api/v1/SuperAdmin/users (the base URL already ends with /api/v1).
const USERS_PATH = '/SuperAdmin/users'

// Builds the error used when a 2xx response does not have the shape we expect.
function createUnexpectedResponseError(): ApiError {
  return new ApiError({
    kind: 'unknown',
    status: null,
    message: 'Unexpected response from the server.',
  })
}

// An unknown status means the Backend broke its contract, so we fail loudly.
function readStatus(value: string): UserStatus {
  if (!isUserStatus(value)) throw createUnexpectedResponseError()
  return value
}

// An unknown or missing role becomes null so one odd row never breaks a whole list.
function readRole(value: string | null): UserRole | null {
  return isKnownRole(value) ? value : null
}

// Converts a raw list/create/promote user into the ManagedUser the app keeps.
function toManagedUser(apiUser: ApiManagedUser | null | undefined): ManagedUser {
  if (apiUser === undefined || apiUser === null) throw createUnexpectedResponseError()

  const { status, role, ...rest } = apiUser
  return { ...rest, status: readStatus(status), role: readRole(role) }
}

// Converts raw details into the ManagedUserDetails the app keeps.
function toManagedUserDetails(apiDetails: ApiUserDetails | null | undefined): ManagedUserDetails {
  if (apiDetails === undefined || apiDetails === null) throw createUnexpectedResponseError()

  const { status, role, ...rest } = apiDetails
  return { ...rest, status: readStatus(status), role: readRole(role) }
}

// GET /SuperAdmin/users?...  (filters become a query string)
// NOTE: the Backend currently returns a plain array without page data.
// When it adds pagination, only this function and its return type change.
async function getUsers(filters: UsersFilters = {}, signal?: AbortSignal): Promise<ManagedUser[]> {
  const response = await apiClient.get<ApiResponse<ApiManagedUser[]>>(
    `${USERS_PATH}${buildUsersQuery(filters)}`,
    { signal },
  )

  if (!Array.isArray(response.data)) throw createUnexpectedResponseError()
  return response.data.map(toManagedUser)
}

// POST /SuperAdmin/users
async function createUser(data: CreateUserRequest): Promise<ManagedUser> {
  const response = await apiClient.post<ApiResponse<ApiManagedUser>>(USERS_PATH, { body: data })
  return toManagedUser(response.data)
}

// GET /SuperAdmin/users/{id}
async function getUserDetails(id: number, signal?: AbortSignal): Promise<ManagedUserDetails> {
  const response = await apiClient.get<ApiResponse<ApiUserDetails>>(`${USERS_PATH}/${id}`, {
    signal,
  })
  return toManagedUserDetails(response.data)
}

// PUT /SuperAdmin/users/{id}/promote-to-delivery (no body)
async function promoteToDelivery(id: number): Promise<ManagedUser> {
  const response = await apiClient.put<ApiResponse<ApiManagedUser>>(
    `${USERS_PATH}/${id}/promote-to-delivery`,
  )
  return toManagedUser(response.data)
}

/**
 * PATCH /SuperAdmin/users/{id}/status
 * Returns nothing on purpose: the documented response example is inconsistent
 * (it shows the old status), so callers should reload the data after success.
 */
async function updateUserStatus(id: number, status: UserStatus): Promise<void> {
  const body: UpdateUserStatusRequest = { status }
  await apiClient.patch<ApiResponse<ApiManagedUser>>(`${USERS_PATH}/${id}/status`, { body })
}

// DELETE /SuperAdmin/users/{id}. The Backend answers with `data: null`.
async function deleteUser(id: number): Promise<void> {
  await apiClient.delete<ApiResponse<null>>(`${USERS_PATH}/${id}`)
}

export const usersService = {
  getUsers,
  createUser,
  getUserDetails,
  promoteToDelivery,
  updateUserStatus,
  deleteUser,
} as const