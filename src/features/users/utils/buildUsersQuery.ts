// src/features/users/utils/buildUsersQuery.ts

/**
 * Turns the list filters into a query string for GET /SuperAdmin/users.
 *
 * Only filters the user actually chose are sent. Empty values are skipped,
 * so no "?search=" is ever added. The result is either "" or starts with "?".
 *
 * This is a pure function (no network, no React): the service appends the
 * result to the endpoint path, because apiClient only builds URLs from paths.
 */

import type { UsersFilters } from '../types/users.types'

export function buildUsersQuery(filters: UsersFilters): string {
  // URLSearchParams encodes spaces and special characters (&, #, ...) safely.
  const params = new URLSearchParams()

  const search = filters.search?.trim()
  if (search) params.set('search', search)

  if (filters.role) params.set('role', filters.role)
  if (filters.status) params.set('status', filters.status)

  // Checked against undefined (not "truthy") so a valid number is never dropped.
  if (filters.per_page !== undefined) params.set('per_page', String(filters.per_page))
  // Same check as per_page: page 1 is valid, so we compare with undefined.
  if (filters.page !== undefined) params.set('page', String(filters.page))

  if (filters.sort_by) params.set('sort_by', filters.sort_by)
  if (filters.sort_dir) params.set('sort_dir', filters.sort_dir)

  const query = params.toString()
  return query === '' ? '' : `?${query}`
}