// src/features/users/components/UserWalletCard.tsx

/**
 * Wallet balance of the user. The Backend sends no currency, so none is shown.
 * The wallet can be absent in two ways: the key is missing (relation not loaded)
 * or it is null (the user has no wallet). Both show "No wallet yet".
 */

import { Wallet } from 'lucide-react'
import type { UserWallet } from '../types/users.types'

interface UserWalletCardProps {
  wallet: UserWallet | null | undefined
  className?: string
}

const BALANCE_FORMATTER = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function UserWalletCard({ wallet, className = '' }: UserWalletCardProps) {
  return (
    <section
      aria-label="Wallet"
      className={`flex items-center gap-4 rounded-card border border-jetak-gray bg-white p-5 shadow-soft ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-jetak-orange-soft text-jetak-orange"
      >
        <Wallet size={22} />
      </span>

      <div className="min-w-0">
        <p className="text-sm text-jetak-navy-light">Wallet balance</p>
        {wallet === undefined || wallet === null ? (
          <p className="text-base font-semibold text-jetak-navy-light">No wallet yet</p>
        ) : (
          <p className="break-words text-2xl font-extrabold text-jetak-navy">
            {BALANCE_FORMATTER.format(wallet.balance)}
          </p>
        )}
      </div>
    </section>
  )
}