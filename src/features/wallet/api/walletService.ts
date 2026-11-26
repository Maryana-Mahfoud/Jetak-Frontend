// src/features/wallet/api/walletService.ts

/**
 * Wallet service: one function per endpoint of the /wallet group.
 *
 *   GET  /wallet/balance        my balance            (any logged-in user)
 *   GET  /wallet/transactions   my transactions       (any logged-in user)
 *   POST /wallet/deposit        add money to a wallet (Super Admin)
 *   POST /wallet/withdraw       take money out        (Super Admin)
 *
 * It calls apiClient, unwraps the `{ status, message, data }` envelope and returns
 * clean, validated data. It has no dependency on React and never touches the token.
 *
 * Who may call what is decided by the Backend (role middleware). The routes and
 * buttons of the app only hide things for a better experience.
 */

import { apiClient } from '../../../core/api/apiClient'
import { ApiError } from '../../../core/api/apiError'
import type { ApiResponse } from '../../../core/api/types'
import { isTransactionType } from '../config/transactionTypes'
import type { TransactionType } from '../config/transactionTypes'
import type {
  ApiMyTransaction,
  DepositRequest,
  MyTransaction,
  MyTransactionsData,
  MyTransactionsFilters,
  WalletBalance,
  WalletData,
  WithdrawRequest,
} from '../types/wallet.types'
import { buildTransactionsQuery } from '../utils/buildTransactionsQuery'

// The Backend path is /api/v1/wallet (the base URL already ends with /api/v1).
const WALLET_PATH = '/wallet'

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

// Converts a raw transaction into the MyTransaction the app keeps.
function toMyTransaction(apiTransaction: ApiMyTransaction | null | undefined): MyTransaction {
  if (apiTransaction === undefined || apiTransaction === null) {
    throw createUnexpectedResponseError()
  }

  const { type, ...rest } = apiTransaction
  return { ...rest, type: readType(type) }
}

// Reads `data.wallet` and checks it. A balance is money: if it is not a number, we do not guess.
function readWallet(data: WalletData | null | undefined): WalletBalance {
  const wallet = data?.wallet
  if (wallet === undefined || wallet === null || typeof wallet.balance !== 'number') {
    throw createUnexpectedResponseError()
  }
  return { id: wallet.id, balance: wallet.balance }
}

// GET /wallet/balance
// No user id is sent: the Backend finds the wallet from the token of the logged-in user.
async function getMyBalance(signal?: AbortSignal): Promise<WalletBalance> {
  const response = await apiClient.get<ApiResponse<WalletData>>(`${WALLET_PATH}/balance`, {
    signal,
  })
  return readWallet(response.data)
}

// GET /wallet/transactions?...
// NOTE: the Backend paginates this list but sends no page data (`meta` is null),
// so the caller infers "is there a next page" from the number of rows received.
async function getMyTransactions(
  filters: MyTransactionsFilters = {},
  signal?: AbortSignal,
): Promise<MyTransaction[]> {
  const response = await apiClient.get<ApiResponse<MyTransactionsData>>(
    `${WALLET_PATH}/transactions${buildTransactionsQuery(filters)}`,
    { signal },
  )

  const transactions = response.data?.transactions
  if (!Array.isArray(transactions)) throw createUnexpectedResponseError()
  return transactions.map(toMyTransaction)
}

// POST /wallet/deposit (Super Admin). Returns the NEW balance of the wallet.
async function deposit(data: DepositRequest): Promise<WalletBalance> {
  const response = await apiClient.post<ApiResponse<WalletData>>(`${WALLET_PATH}/deposit`, {
    body: data,
  })
  return readWallet(response.data)
}

// POST /wallet/withdraw (Super Admin). Returns the NEW balance of the wallet.
// If the balance is not enough, the Backend answers 422 with an error on `amount`.
async function withdraw(data: WithdrawRequest): Promise<WalletBalance> {
  const response = await apiClient.post<ApiResponse<WalletData>>(`${WALLET_PATH}/withdraw`, {
    body: data,
  })
  return readWallet(response.data)
}

export const walletService = {
  getMyBalance,
  getMyTransactions,
  deposit,
  withdraw,
} as const