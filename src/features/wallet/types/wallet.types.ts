// src/features/wallet/types/wallet.types.ts

/**
 * Types for the Wallet & Transactions feature.
 *
 * Field names match the Laravel Backend exactly (snake_case). They were taken from
 * the Apidog documentation and from the Backend source code (Resources, Requests, Actions).
 *
 * Like the other features, an entity has two shapes:
 * - Api*  : the raw shape sent by the Backend. `type` and `role` are plain strings
 *           because they are not validated yet.
 * - the other one: what the app keeps after the service has validated them.
 *   An unknown `type` or `role` becomes null instead of breaking the whole list.
 *
 * Money (`amount`, `balance`) is a number in every endpoint of this feature.
 */

import type { ApiResponse } from '../../../core/api/types'
import type { UserRole } from '../../auth/config/roles'
import type { TransactionType } from '../config/transactionTypes'

/* -------------------------------------------------------------------------- */
/* Response envelope with page data                                           */
/* -------------------------------------------------------------------------- */

// Page data sent by GET /transactions (Laravel paginator).
export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

// ApiResponse has no `meta`, so the paginated endpoint extends it here (core stays untouched).
export interface PaginatedApiResponse<T> extends ApiResponse<T> {
  meta: PaginationMeta
}

/* -------------------------------------------------------------------------- */
/* Wallet balance (my wallet, deposit, withdraw)                              */
/* -------------------------------------------------------------------------- */

export interface WalletBalance {
  id: number
  balance: number
}

// `data` of GET /wallet/balance, POST /wallet/deposit and POST /wallet/withdraw.
export interface WalletData {
  wallet: WalletBalance
}

/* -------------------------------------------------------------------------- */
/* My transactions (GET /wallet/transactions)                                 */
/* -------------------------------------------------------------------------- */

// Raw transaction of the logged-in user (WalletTransactionResource).
export interface ApiMyTransaction {
  id: number
  wallet_id: number
  type: string
  amount: number
  description: string | null
  // Can be null (the documented example has null).
  created_at: string | null
}

// Validated transaction kept by the app.
export interface MyTransaction extends Omit<ApiMyTransaction, 'type'> {
  // null means the Backend sent a type this app does not know.
  type: TransactionType | null
}

// `data` of GET /wallet/transactions. The response has no page data (`meta` is null).
export interface MyTransactionsData {
  transactions: ApiMyTransaction[]
}

/* -------------------------------------------------------------------------- */
/* Admin: all transactions (GET /transactions)                                */
/* -------------------------------------------------------------------------- */

// Owner of a transaction, as shown in the list (AdminTransactionResource).
export interface TransactionUserSummary {
  id: number
  name: string
  email: string
  phone: string
}

// Raw row of the admin list.
export interface ApiAdminTransaction {
  id: number
  wallet_id: number
  type: string
  amount: number
  // The Backend has no such column today, so this is always null. It is not displayed.
  balance: number | null
  description: string | null
  // The key is missing when the Backend cannot load the owner of the wallet.
  user?: TransactionUserSummary
  created_at: string | null
}

export interface AdminTransaction extends Omit<ApiAdminTransaction, 'type'> {
  type: TransactionType | null
}

// What the service returns for one page of the admin list.
export interface AdminTransactionsPage {
  transactions: AdminTransaction[]
  meta: PaginationMeta
}

/* -------------------------------------------------------------------------- */
/* Admin: transaction details (GET /transactions/{id})                        */
/* -------------------------------------------------------------------------- */

// The wallet the transaction belongs to.
export interface TransactionWalletSummary {
  id: number
  // The CURRENT balance of the wallet, not the balance at the time of the transaction.
  current_balance: number
}

// Raw owner of the transaction (AdminTransactionDetailsResource).
export interface ApiTransactionUserDetails {
  id: number
  name: string
  email: string
  phone: string
  // Plain text for now: the wallet feature does not need to validate it.
  status: string
  // Null for accounts without housing data (for example admin accounts).
  building_number: number | null
  room_number: number | null
  // A user can have no role.
  role: string | null
}

export interface TransactionUserDetails extends Omit<ApiTransactionUserDetails, 'role'> {
  role: UserRole | null
}

export interface ApiTransactionDetails {
  id: number
  type: string
  amount: number
  // Always null today (see ApiAdminTransaction). Not displayed.
  balance: number | null
  description: string | null
  // Both keys are missing when the relation could not be loaded.
  wallet?: TransactionWalletSummary
  user?: ApiTransactionUserDetails
  created_at: string | null
  updated_at: string | null
}

export interface TransactionDetails extends Omit<ApiTransactionDetails, 'type' | 'user'> {
  type: TransactionType | null
  user?: TransactionUserDetails
}

// `data` of GET /transactions/{id}.
export interface TransactionDetailsData {
  transaction: ApiTransactionDetails
}

/* -------------------------------------------------------------------------- */
/* Requests: deposit and withdraw (Super Admin)                               */
/* -------------------------------------------------------------------------- */

// Body of POST /wallet/deposit and POST /wallet/withdraw (same rules for both).
export interface WalletAmountRequest {
  // The wallet owner. Must exist in the Backend, otherwise it answers 422.
  user_id: number
  // From 0.01 to 1,000,000. The Backend rounds to two decimals.
  amount: number
  // Optional, up to 255 characters. If it is left out, the Backend writes a default text.
  description?: string
}

export type DepositRequest = WalletAmountRequest
export type WithdrawRequest = WalletAmountRequest

/* -------------------------------------------------------------------------- */
/* List filters (query parameters)                                            */
/* -------------------------------------------------------------------------- */

// GET /wallet/transactions accepts only deposit and spend as `type`.
export interface MyTransactionsFilters {
  type?: TransactionType
  // Backend limits: 1 to 100, default 10.
  per_page?: number
  // Not in the Backend rules, but Laravel's paginator reads `page` on its own.
  page?: number
}

// GET /transactions. There is no search and no user filter in the Backend.
export interface AdminTransactionsFilters {
  type?: TransactionType
  // Date-only values such as "2026-11-21".
  from_date?: string
  // Must not be before `from_date`, otherwise the Backend answers 422.
  to_date?: string
  per_page?: number
  page?: number
}