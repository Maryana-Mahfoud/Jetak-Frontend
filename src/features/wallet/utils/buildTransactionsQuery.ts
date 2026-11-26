// src/features/wallet/utils/buildTransactionsQuery.ts

/**
 * Turns the list filters into a query string for the two transaction lists:
 *   GET /wallet/transactions  (my transactions: type, per_page, page)
 *   GET /transactions         (admin list: type, from_date, to_date, per_page, page)
 *
 * The "my transactions" filters are a subset of the admin filters, so one function
 * serves both. Only filters the user actually chose are sent: empty values are
 * skipped. The result is either "" or starts with "?".
 *
 * This is a pure function (no network, no React): the service appends the
 * result to the endpoint path, because apiClient only builds URLs from paths.
 */

import type { AdminTransactionsFilters } from '../types/wallet.types'

export function buildTransactionsQuery(filters: AdminTransactionsFilters): string {
  // URLSearchParams encodes special characters safely.
  const params = new URLSearchParams()

  if (filters.type) params.set('type', filters.type)

  // Date-only values such as "2026-11-21". An empty string means "no date".
  if (filters.from_date) params.set('from_date', filters.from_date)
  if (filters.to_date) params.set('to_date', filters.to_date)

  // Checked against undefined (not "truthy") so a valid number is never dropped.
  if (filters.per_page !== undefined) params.set('per_page', String(filters.per_page))
  if (filters.page !== undefined) params.set('page', String(filters.page))

  const query = params.toString()
  return query === '' ? '' : `?${query}`
}