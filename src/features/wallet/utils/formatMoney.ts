// src/features/wallet/utils/formatMoney.ts

/**
 * Money helpers shared by the wallet screens (balance card, transaction rows, details).
 *
 * The Backend sends no currency, so none is shown.
 * The formatter is created once and reused (creating one is the costly part).
 * No library: Intl is built into the browser.
 */

import type { TransactionDirection } from '../config/transactionTypes'

const MONEY_FORMATTER = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

// 1250 -> "1,250.00". Shows a dash when there is no valid number.
export function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—'
  return MONEY_FORMATTER.format(value)
}

/**
 * Formats an amount with a sign that comes from the transaction direction:
 *   credit -> "+75.00"    debit -> "−75.00"
 * When the direction is unknown (null) the amount is shown without a sign,
 * because we cannot tell whether the money came in or went out.
 *
 * The absolute value is used on purpose: the sign always comes from the direction,
 * so a negative number can never produce something like "+-5.00".
 */
export function formatSignedMoney(
  value: number | null | undefined,
  direction: TransactionDirection | null,
): string {
  const absolute = value === null || value === undefined ? value : Math.abs(value)
  const formatted = formatMoney(absolute)

  if (formatted === '—' || direction === null) return formatted
  return `${direction === 'credit' ? '+' : '−'}${formatted}`
}