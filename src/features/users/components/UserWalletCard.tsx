// src/features/users/components/UserWalletCard.tsx

/**
 * Wallet balance of the user, with the two money operations of the Super Admin.
 * The Backend sends no currency, so none is shown.
 *
 * The wallet can be absent in two ways: the key is missing (relation not loaded)
 * or it is null (the user has no wallet). Both show "No wallet yet".
 *
 * The buttons are optional: without `onDeposit` and `onWithdraw` the card is read-only.
 * - Add balance is disabled for an account that is not active (the Backend refuses it).
 * - Withdraw is hidden when there is no wallet, so a failed withdrawal never creates one.
 * The card sends nothing itself: the page opens the dialog and runs the operation.
 */

import { Minus, Plus, Wallet } from 'lucide-react'
import { Button } from '../../../shared/components/Button'
import { formatMoney } from '../../wallet/utils/formatMoney'
import type { UserWallet } from '../types/users.types'

interface UserWalletCardProps {
  wallet: UserWallet | null | undefined
  onDeposit?: () => void
  onWithdraw?: () => void
  // false when the account is not active: the Backend only accepts deposits to active accounts.
  canDeposit?: boolean
  className?: string
}

export function UserWalletCard({
  wallet,
  onDeposit,
  onWithdraw,
  canDeposit = true,
  className = '',
}: UserWalletCardProps) {
  const hasWallet = wallet !== undefined && wallet !== null
  const showActions = onDeposit !== undefined || onWithdraw !== undefined

  return (
    <section
      aria-label="Wallet"
      className={`flex flex-col gap-4 rounded-card border border-jetak-gray bg-white p-5 shadow-soft ${className}`}
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-jetak-orange-soft text-jetak-orange"
        >
          <Wallet size={22} />
        </span>

        <div className="min-w-0">
          <p className="text-sm text-jetak-navy-light">Wallet balance</p>
          {hasWallet ? (
            <p className="break-words text-2xl font-extrabold text-jetak-navy">
              {formatMoney(wallet.balance)}
            </p>
          ) : (
            <p className="text-base font-semibold text-jetak-navy-light">No wallet yet</p>
          )}
        </div>
      </div>

      {showActions && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {onDeposit !== undefined && (
              <Button size="sm" disabled={!canDeposit} onClick={onDeposit}>
                <Plus size={16} aria-hidden="true" />
                Add balance
              </Button>
            )}
            {onWithdraw !== undefined && hasWallet && (
              <Button variant="secondary" size="sm" onClick={onWithdraw}>
                <Minus size={16} aria-hidden="true" />
                Withdraw
              </Button>
            )}
          </div>

          {!canDeposit && (
            <p className="text-xs text-jetak-navy-light">
              Only active accounts can receive money.
            </p>
          )}
        </div>
      )}
    </section>
  )
}