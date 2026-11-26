// src/features/wallet/utils/transactionsSearchParams.ts

/**
 * Keeps the transaction list filters in the page URL
 * (for example "?type=deposit&from_date=2026-11-01&page=2").
 *
 * Why the URL: the back button works, a refresh keeps the filters, and coming back from
 * a transaction's details page returns to the same list. The URL is user-editable, so every
 * value is checked here and anything invalid is ignored (it never reaches the Backend).
 *
 * Two screens use it, with different rules from the Backend:
 * - Admin list (GET /transactions):         type (3 values), from_date, to_date, page
 * - My transactions (GET /wallet/transactions): type (deposit | spend only), page
 *
 * Pure functions: no React, no network.
 */

import { ADMIN_FILTER_TYPES, MY_WALLET_FILTER_TYPES } from '../config/transactionTypes'
import type { TransactionType } from '../config/transactionTypes'
import type { AdminTransactionsFilters, MyTransactionsFilters } from '../types/wallet.types'

// Rows per page. It is the Backend default, but it is always sent so the "my transactions"
// screen can tell whether a next page exists (a full page means there may be more).
export const TRANSACTIONS_PAGE_SIZE = 10

// Date-only values such as "2026-11-21".
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// A type is accepted only if this screen's endpoint accepts it. Anything else becomes null.
function readType(raw: string | null, allowed: readonly TransactionType[]): TransactionType | null {
  return allowed.find((type) => type === raw) ?? null
}

// A page is a whole number from 1. Anything else ("0", "-2", "abc", "") becomes page 1.
function readPage(raw: string | null): number {
  if (raw === null) return 1
  const page = Number(raw)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

// Accepts only a real calendar date written as YYYY-MM-DD, otherwise null.
function readDate(raw: string | null): string | null {
  if (raw === null || !DATE_ONLY_PATTERN.test(raw)) return null

  const date = new Date(`${raw}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return null

  // Round trip: a date like "2026-02-31" must not be silently moved to March.
  return date.toISOString().slice(0, 10) === raw ? raw : null
}

// Reads the URL and returns the filters of the Super Admin list.
export function readAdminTransactionsFilters(params: URLSearchParams): AdminTransactionsFilters {
  const filters: AdminTransactionsFilters = {
    per_page: TRANSACTIONS_PAGE_SIZE,
    page: readPage(params.get('page')),
  }

  const type = readType(params.get('type'), ADMIN_FILTER_TYPES)
  if (type !== null) filters.type = type

  const fromDate = readDate(params.get('from_date'))
  if (fromDate !== null) filters.from_date = fromDate

  const toDate = readDate(params.get('to_date'))
  // The Backend answers 422 when the end date is before the start date, so we ignore that one.
  // YYYY-MM-DD strings sort the same way as the dates they describe.
  if (toDate !== null && (fromDate === null || toDate >= fromDate)) filters.to_date = toDate

  return filters
}

// Reads the URL and returns the filters of "my transactions" (no dates in this endpoint).
export function readMyTransactionsFilters(params: URLSearchParams): MyTransactionsFilters {
  const filters: MyTransactionsFilters = {
    per_page: TRANSACTIONS_PAGE_SIZE,
    page: readPage(params.get('page')),
  }

  const type = readType(params.get('type'), MY_WALLET_FILTER_TYPES)
  if (type !== null) filters.type = type

  return filters
}

type TransactionsParamKey = 'type' | 'from_date' | 'to_date' | 'page'

// For each key: a value to set, or null to remove it from the URL.
export type TransactionsParamChanges = Partial<Record<TransactionsParamKey, string | null>>

/**
 * Returns a new URLSearchParams with the changes applied (the current one is not modified).
 * - null or an empty value removes the key, so the URL stays clean.
 * - Changing anything except the page sends the user back to page 1, because the
 *   old page number means nothing for a different set of results.
 * - If the end date ends up before the start date, the end date is removed.
 */
export function updateTransactionsParams(
  current: URLSearchParams,
  changes: TransactionsParamChanges,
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

  const fromDate = next.get('from_date')
  const toDate = next.get('to_date')
  if (fromDate !== null && toDate !== null && toDate < fromDate) next.delete('to_date')

  return next
}

// True when a type or a date filter is on (paging does not count).
// "My transactions" filters are accepted too: they are a subset of the admin ones.
export function hasActiveTransactionsFilters(filters: AdminTransactionsFilters): boolean {
  return (
    filters.type !== undefined || filters.from_date !== undefined || filters.to_date !== undefined
  )
}