// src/features/users/utils/usersSearchParams.ts

/**
 * Keeps the users list filters in the page URL (for example "?role=Student&page=2").
 *
 * Why the URL: the back button works, a refresh keeps the filters, and coming back from
 * a user's details page returns to the same list. The URL is user-editable, so every value
 * is checked here and anything invalid is ignored (it never reaches the Backend).
 *
 * Pure functions: no React, no network.
 */

import { isKnownRole } from '../../auth/config/roles'
import { isUserStatus } from '../config/userStatuses'
import type { SortDirection, UserSortField, UsersFilters } from '../types/users.types'

// Rows per page. It is the Backend default, but it is always sent so the page can tell
// whether a next page exists (a full page means there may be more).
export const USERS_PAGE_SIZE = 10

// The Backend rejects a search longer than this with a 422.
const MAX_SEARCH_LENGTH = 255

const SORT_FIELDS: readonly UserSortField[] = ['id', 'name', 'created_at']
const SORT_DIRECTIONS: readonly SortDirection[] = ['asc', 'desc']

// Narrowing helpers: they turn a plain string from the URL into a known value, or fail.
function isSortField(value: string | null): value is UserSortField {
  return SORT_FIELDS.some((field) => field === value)
}

function isSortDirection(value: string | null): value is SortDirection {
  return SORT_DIRECTIONS.some((direction) => direction === value)
}

// A page is a whole number from 1. Anything else ("0", "-2", "abc", "") becomes page 1.
function readPage(raw: string | null): number {
  if (raw === null) return 1
  const page = Number(raw)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

// Reads the URL and returns the filters to send to the Backend.
export function readUsersFilters(params: URLSearchParams): UsersFilters {
  const filters: UsersFilters = {
    per_page: USERS_PAGE_SIZE,
    page: readPage(params.get('page')),
  }

  const search = params.get('search')?.trim()
  if (search) filters.search = search.slice(0, MAX_SEARCH_LENGTH)

  const role = params.get('role')
  if (isKnownRole(role)) filters.role = role

  const status = params.get('status')
  if (isUserStatus(status)) filters.status = status

  const sortBy = params.get('sort_by')
  if (isSortField(sortBy)) filters.sort_by = sortBy

  const sortDir = params.get('sort_dir')
  if (isSortDirection(sortDir)) filters.sort_dir = sortDir

  return filters
}

type UsersParamKey = 'search' | 'role' | 'status' | 'sort_by' | 'sort_dir' | 'page'

// For each key: a value to set, or null to remove it from the URL.
export type UsersParamChanges = Partial<Record<UsersParamKey, string | null>>

/**
 * Returns a new URLSearchParams with the changes applied (the current one is not modified).
 * - null or an empty value removes the key, so the URL stays clean.
 * - Changing anything except the page sends the user back to page 1, because the
 *   old page number means nothing for a different set of results.
 */
export function updateUsersParams(
  current: URLSearchParams,
  changes: UsersParamChanges,
): URLSearchParams {
  const next = new URLSearchParams(current)

  for (const [key, value] of Object.entries(changes)) {
    if (value === null || value === undefined || value === '') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
  }

  if (!('page' in changes)) next.delete('page')

  return next
}

// True when a search or a role/status filter is on (sorting and paging do not count).
export function hasActiveUsersFilters(filters: UsersFilters): boolean {
  return (
    filters.search !== undefined || filters.role !== undefined || filters.status !== undefined
  )
}