// src/features/wallet/components/WalletBalanceCard.tsx

/**
 * The current balance of the wallet, shown as a big orange card at the top of "My wallet".
 * Text is navy on the orange background (white on orange has too little contrast for small text).
 *
 * States:
 * - first load (no balance yet): a pulsing gray skeleton in place of the number
 * - success: the balance in large type
 * - reloading: the previous balance stays visible, faded
 * - error without a balance: the message and a "Try again" button
 * - error with a previous balance: the balance stays visible, with a small notice under it
 *   saying it may be out of date, and a "Try again" button
 *
 * The balance is always the number the Backend sent: nothing is calculated here.
 * The Backend sends no currency, so none is shown.
 * The card fetches nothing: the page reads useMyWallet and passes the values in.
 */

import { Wallet } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import type { WalletBalance } from '../types/wallet.types'
import { formatMoney } from '../utils/formatMoney'

export type WalletBalanceCardStatus = 'loading' | 'success' | 'error'

interface WalletBalanceCardProps {
  status: WalletBalanceCardStatus
  // null until the first load succeeds.
  wallet: WalletBalance | null
  // Only set when status is 'error'.
  errorMessage: string | null
  onRetry: () => void
  className?: string
}

export function WalletBalanceCard({
  status,
  wallet,
  errorMessage,
  onRetry,
  className = '',
}: WalletBalanceCardProps) {
  const isLoading = status === 'loading'
  const hasError = status === 'error'
  const message = errorMessage ?? 'Could not load the balance.'

  return (
    <section
      aria-label="Wallet balance"
      aria-busy={isLoading}
      className={`flex flex-col gap-4 rounded-card bg-linear-to-br from-jetak-orange to-jetak-orange-dark p-6 text-jetak-navy shadow-soft ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jetak-navy text-white"
        >
          <Wallet size={22} />
        </span>
        <p className="text-sm font-semibold">Current balance</p>
      </div>

      {wallet !== null ? (
        <>
          {/* break-words: a very large number wraps instead of widening the card. */}
          <p
            className={`break-words text-4xl font-extrabold tabular-nums transition-opacity duration-200 ${isLoading ? 'opacity-60' : ''}`}
          >
            {formatMoney(wallet.balance)}
          </p>

          {hasError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2 text-sm font-medium"
            >
              <span className="min-w-0">{message} This balance may be out of date.</span>
              <Button variant="secondary" size="sm" onClick={onRetry}>
                Try again
              </Button>
            </div>
          )}
        </>
      ) : hasError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2 text-sm font-medium"
        >
          <span className="min-w-0">{message}</span>
          <Button variant="secondary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* Decorative skeleton; the text below is what screen readers announce. */}
          <div aria-hidden="true" className="h-10 w-48 max-w-full animate-pulse rounded bg-jetak-navy/15" />
          <span className="sr-only">Loading balance</span>
        </>
      )}
    </section>
  )
}