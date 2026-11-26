// src/features/wallet/hooks/useMyWallet.ts

/**
 * Loads the data of the "My wallet" screen: my balance and my transactions.
 *
 * - Two independent requests, each with its own status, so a failed list does not hide the
 *   balance (and the other way round).
 * - Changing the filters or the page refetches only the transactions, not the balance.
 * - `reload()` fetches both again with the same filters.
 * - While a request is running, the previous rows / balance stay visible.
 * - Cancels a request that a newer one replaced (and the one StrictMode starts twice in dev).
 *
 * The page never calls the service directly: it only reads this hook.
 */

import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { walletService } from '../api/walletService'
import type { MyTransaction, MyTransactionsFilters, WalletBalance } from '../types/wallet.types'
import { TRANSACTIONS_PAGE_SIZE } from '../utils/transactionsSearchParams'

export type MyWalletSectionStatus = 'loading' | 'success' | 'error'

// The result of one finished request, tagged with the request it belongs to.
interface BalanceResult {
  key: string
  wallet: WalletBalance | null
  errorMessage: string | null
}

interface TransactionsResult {
  key: string
  transactions: MyTransaction[]
  errorMessage: string | null
}

interface BalanceSection {
  status: MyWalletSectionStatus
  // null until the first load succeeds.
  wallet: WalletBalance | null
  // Only set when status is 'error'.
  errorMessage: string | null
}

interface TransactionsSection {
  status: MyWalletSectionStatus
  items: MyTransaction[]
  // Only set when status is 'error'.
  errorMessage: string | null
  // The Backend sends no page data for this list, so a full page means "there may be more".
  hasNextPage: boolean
}

interface UseMyWalletResult {
  balance: BalanceSection
  transactions: TransactionsSection
  reload: () => void
}

export function useMyWallet(filters: MyTransactionsFilters): UseMyWalletResult {
  const [balanceResult, setBalanceResult] = useState<BalanceResult | null>(null)
  const [transactionsResult, setTransactionsResult] = useState<TransactionsResult | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // The balance does not depend on the filters, so its key changes only on reload.
  const balanceKey = `balance#${reloadCount}`

  // A stable text key: a new `filters` object on every render must not retrigger the effect.
  const filtersKey = JSON.stringify(filters)
  const transactionsKey = `${filtersKey}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()

    walletService
      .getMyBalance(controller.signal)
      .then((wallet) => {
        if (controller.signal.aborted) return
        setBalanceResult({ key: balanceKey, wallet, errorMessage: null })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        setBalanceResult((previous) => ({
          key: balanceKey,
          // Keep the previous balance visible instead of emptying the card.
          wallet: previous?.wallet ?? null,
          errorMessage: getErrorMessage(caught),
        }))
      })

    return () => controller.abort()
  }, [balanceKey])

  useEffect(() => {
    const controller = new AbortController()
    const currentFilters = JSON.parse(filtersKey) as MyTransactionsFilters

    walletService
      .getMyTransactions(currentFilters, controller.signal)
      .then((transactions) => {
        if (controller.signal.aborted) return
        setTransactionsResult({ key: transactionsKey, transactions, errorMessage: null })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        setTransactionsResult((previous) => ({
          key: transactionsKey,
          // Keep the previous rows visible instead of emptying the list.
          transactions: previous?.transactions ?? [],
          errorMessage: getErrorMessage(caught),
        }))
      })

    return () => controller.abort()
  }, [filtersKey, transactionsKey])

  const reload = useCallback(() => {
    setReloadCount((count) => count + 1)
  }, [])

  // Loading is derived: the stored result belongs to an older request (or none yet).
  const isBalanceLoading = balanceResult === null || balanceResult.key !== balanceKey
  const areTransactionsLoading =
    transactionsResult === null || transactionsResult.key !== transactionsKey

  let balanceStatus: MyWalletSectionStatus = 'loading'
  if (!isBalanceLoading) balanceStatus = balanceResult.errorMessage === null ? 'success' : 'error'

  let transactionsStatus: MyWalletSectionStatus = 'loading'
  if (!areTransactionsLoading) {
    transactionsStatus = transactionsResult.errorMessage === null ? 'success' : 'error'
  }

  const items = transactionsResult?.transactions ?? []
  const pageSize = filters.per_page ?? TRANSACTIONS_PAGE_SIZE

  return {
    balance: {
      status: balanceStatus,
      wallet: balanceResult?.wallet ?? null,
      errorMessage: !isBalanceLoading ? balanceResult.errorMessage : null,
    },
    transactions: {
      status: transactionsStatus,
      items,
      errorMessage: !areTransactionsLoading ? transactionsResult.errorMessage : null,
      hasNextPage: items.length === pageSize,
    },
    reload,
  }
}