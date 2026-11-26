// src/features/wallet/api/transactionsService.ts

/**
 * Transactions service (Super Admin): one function per endpoint of the /transactions group.
 *
 *   GET /transactions        every transaction of the platform, with filters and page data
 *   GET /transactions/{id}   the details of one transaction
 *
 * Both routes are protected by the Super Admin role in the Backend. The app only
 * hides the screens from other roles for a better experience.
 *
 * It calls apiClient, unwraps the `{ status, message, data }` envelope and returns
 * clean, validated data. It has no dependency on React and never touches the token.
 */

import { apiClient } from '../../../core/api/apiClient'
import { ApiError } from '../../../core/api/apiError'
import type { ApiResponse } from '../../../core/api/types'
import { isKnownRole } from '../../auth/config/roles'
import { isTransactionType } from '../config/transactionTypes'
import type { TransactionType } from '../config/transactionTypes'
import type {
  AdminTransaction,
  AdminTransactionsFilters,
  AdminTransactionsPage,
  ApiAdminTransaction,
  ApiTransactionDetails,
  ApiTransactionUserDetails,
  PaginatedApiResponse,
  PaginationMeta,
  TransactionDetails,
  TransactionDetailsData,
  TransactionUserDetails,
} from '../types/wallet.types'
import { buildTransactionsQuery } from '../utils/buildTransactionsQuery'

// The Backend path is /api/v1/transactions (the base URL already ends with /api/v1).
const TRANSACTIONS_PATH = '/transactions'

// Builds the error used when a 2xx response does not have the shape we expect.
function createUnexpectedResponseError(): ApiError {
  return new ApiError({
    kind: 'unknown',
    status: null,
    message: 'Unexpected response from the server.',
  })
}

// An unknown type becomes null so one odd row never breaks a whole list.
function readType(value: string): TransactionType | null {
  return isTransactionType(value) ? value : null
}

// Page data is required here: the screen builds its page numbers from it.
function readMeta(meta: PaginationMeta | null | undefined): PaginationMeta {
  if (
    meta === undefined ||
    meta === null ||
    typeof meta.current_page !== 'number' ||
    typeof meta.last_page !== 'number' ||
    typeof meta.per_page !== 'number' ||
    typeof meta.total !== 'number'
  ) {
    throw createUnexpectedResponseError()
  }

  return {
    current_page: meta.current_page,
    last_page: meta.last_page,
    per_page: meta.per_page,
    total: meta.total,
  }
}

// Converts a raw list row into the AdminTransaction the app keeps.
function toAdminTransaction(apiTransaction: ApiAdminTransaction | null | undefined): AdminTransaction {
  if (apiTransaction === undefined || apiTransaction === null) {
    throw createUnexpectedResponseError()
  }

  const { type, ...rest } = apiTransaction
  return { ...rest, type: readType(type) }
}

// An unknown or missing role becomes null (the screen shows "Unknown").
function toUserDetails(apiUser: ApiTransactionUserDetails): TransactionUserDetails {
  const { role, ...rest } = apiUser
  return { ...rest, role: isKnownRole(role) ? role : null }
}

// Converts raw details into the TransactionDetails the app keeps.
// `user` and `wallet` are optional: if the Backend leaves them out, we leave them out too.
function toTransactionDetails(
  apiDetails: ApiTransactionDetails | null | undefined,
): TransactionDetails {
  if (apiDetails === undefined || apiDetails === null) throw createUnexpectedResponseError()

  const { type, user, ...rest } = apiDetails
  return {
    ...rest,
    type: readType(type),
    ...(user !== undefined && user !== null ? { user: toUserDetails(user) } : {}),
  }
}

// GET /transactions?type=...&from_date=...&to_date=...&per_page=...&page=...
// Returns the rows of one page together with the page data (current page, last page, total).
async function getTransactions(
  filters: AdminTransactionsFilters = {},
  signal?: AbortSignal,
): Promise<AdminTransactionsPage> {
  const response = await apiClient.get<PaginatedApiResponse<ApiAdminTransaction[]>>(
    `${TRANSACTIONS_PATH}${buildTransactionsQuery(filters)}`,
    { signal },
  )

  if (!Array.isArray(response.data)) throw createUnexpectedResponseError()

  return {
    transactions: response.data.map(toAdminTransaction),
    meta: readMeta(response.meta),
  }
}

// GET /transactions/{id}. The answer is wrapped as `data.transaction`.
async function getTransactionDetails(
  id: number,
  signal?: AbortSignal,
): Promise<TransactionDetails> {
  const response = await apiClient.get<ApiResponse<TransactionDetailsData>>(
    `${TRANSACTIONS_PATH}/${id}`,
    { signal },
  )
  return toTransactionDetails(response.data?.transaction)
}

export const transactionsService = {
  getTransactions,
  getTransactionDetails,
} as const