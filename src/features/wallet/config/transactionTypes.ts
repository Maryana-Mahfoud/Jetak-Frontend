// src/features/wallet/config/transactionTypes.ts

/**
 * Single source of truth for wallet transaction types.
 *
 * The values are the exact strings stored by the Backend in `transactions.type`
 * (taken from DepositWalletAction, WithdrawWalletAction and the list Requests).
 * The Backend does not document the meaning of "spend"; the label stays neutral.
 *
 * This file has no dependency on React or on any other feature.
 */

// A const object + a union type instead of an enum, because "erasableSyntaxOnly" is enabled.
export const TRANSACTION_TYPES = {
  deposit: 'deposit',
  withdraw: 'withdraw',
  spend: 'spend',
} as const

export type TransactionType = (typeof TRANSACTION_TYPES)[keyof typeof TRANSACTION_TYPES]

// Record<TransactionType, string> makes the build fail if a new type has no label.
export const TRANSACTION_TYPE_LABELS: Record<TransactionType, string> = {
  deposit: 'Deposit',
  withdraw: 'Withdrawal',
  spend: 'Spend',
}

// Whether a transaction adds money to the wallet or takes money out of it.
// It decides the sign (+ / -) and the color the screens show next to the amount.
export type TransactionDirection = 'credit' | 'debit'

export const TRANSACTION_DIRECTIONS: Record<TransactionType, TransactionDirection> = {
  deposit: 'credit',
  withdraw: 'debit',
  spend: 'debit',
}

const KNOWN_TRANSACTION_TYPES: readonly string[] = Object.values(TRANSACTION_TYPES)

// Checks at runtime that a value from the Backend is a type this app knows.
export function isTransactionType(value: unknown): value is TransactionType {
  return typeof value === 'string' && KNOWN_TRANSACTION_TYPES.includes(value)
}

/**
 * Types the Backend accepts in the `type` filter, per screen.
 * - A normal user: GET /wallet/transactions accepts only deposit and spend.
 * - Super Admin:   GET /transactions accepts all three.
 * Offering a type the endpoint rejects would make the Backend answer 422.
 */
export const MY_WALLET_FILTER_TYPES: readonly TransactionType[] = [
  TRANSACTION_TYPES.deposit,
  TRANSACTION_TYPES.spend,
]

export const ADMIN_FILTER_TYPES: readonly TransactionType[] = [
  TRANSACTION_TYPES.deposit,
  TRANSACTION_TYPES.withdraw,
  TRANSACTION_TYPES.spend,
]