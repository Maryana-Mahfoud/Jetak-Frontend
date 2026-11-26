// src/features/wallet/utils/walletAmountValidation.ts

/**
 * Form values, local validation and conversion for the deposit / withdraw form.
 *
 * The rules come from DepositWalletRequest and WithdrawWalletRequest in the Backend
 * (amount: required, numeric, min 0.01, max 1,000,000; description: optional, max 255).
 * They catch most mistakes before sending, but the Backend stays the real authority:
 * it validates again and can still refuse (for example "Insufficient wallet balance").
 *
 * Pure functions: no React, no network.
 */

// Limits from the Backend rules. Exported so the dialog can show them.
export const WALLET_AMOUNT_MIN = 0.01
export const WALLET_AMOUNT_MAX = 1_000_000
export const WALLET_DESCRIPTION_MAX_LENGTH = 255

// Everything the admin types is text.
export interface WalletAmountFormValues {
  amount: string
  description: string
}

// One message per field that failed.
export interface WalletAmountFormErrors {
  amount?: string
  description?: string
}

// Digits with at most two decimals. Accepts "25", "25.5", "25.50", "25." and ".5".
// The Backend rounds to two decimals without warning, so a third decimal is refused here
// instead of silently changing the amount the admin typed.
const AMOUNT_PATTERN = /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/

/**
 * Cleans what the admin types in the amount field: keeps only digits and one dot, and cuts
 * the decimals to two digits. Used on every change, so letters and signs never appear.
 */
export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^\d.]/g, '')
  const [whole, ...decimals] = cleaned.split('.')
  if (decimals.length === 0) return whole
  return `${whole}.${decimals.join('').slice(0, 2)}`
}

// Counts real characters (not UTF-16 units), the way Laravel's `max:255` does.
function countCharacters(value: string): number {
  return [...value].length
}

function validateAmount(raw: string): string | undefined {
  const value = raw.trim()
  if (value === '') return 'Amount is required.'

  if (!AMOUNT_PATTERN.test(value)) {
    return 'Enter a valid amount with up to two decimal places, for example 25.50.'
  }

  const amount = Number(value)
  if (amount < WALLET_AMOUNT_MIN) return `Amount must be at least ${WALLET_AMOUNT_MIN}.`
  if (amount > WALLET_AMOUNT_MAX) return 'Amount cannot be more than 1,000,000.'

  return undefined
}

function validateDescription(raw: string): string | undefined {
  if (countCharacters(raw.trim()) > WALLET_DESCRIPTION_MAX_LENGTH) {
    return `Description cannot be longer than ${WALLET_DESCRIPTION_MAX_LENGTH} characters.`
  }
  return undefined
}

// Checks the whole form. An empty object means the form is valid.
export function validateWalletAmount(values: WalletAmountFormValues): WalletAmountFormErrors {
  const errors: WalletAmountFormErrors = {}

  const amountError = validateAmount(values.amount)
  if (amountError !== undefined) errors.amount = amountError

  const descriptionError = validateDescription(values.description)
  if (descriptionError !== undefined) errors.description = descriptionError

  return errors
}

export function hasWalletAmountErrors(errors: WalletAmountFormErrors): boolean {
  return errors.amount !== undefined || errors.description !== undefined
}

/**
 * Converts valid form values into what the actions hook keeps while waiting for confirmation.
 * Call it only after validateWalletAmount returned no errors.
 * (The returned shape is the same as the hook's WalletActionDraft; it is typed here without
 * importing the hook, so utils never depend on hooks.)
 */
export function toWalletActionDraft(values: WalletAmountFormValues): {
  amount: number
  description: string
} {
  return {
    amount: Number(values.amount.trim()),
    description: values.description.trim(),
  }
}