// src/features/wallet/hooks/useAdminTransactions.ts

/**
 * Loads one page of the platform-wide transaction list (Super Admin).
 *
 * - Refetches when the filters change and cancels the previous request.
 * - Exposes a simple status: 'loading' | 'success' | 'error'.
 * - Returns the page data (`meta`): current page, last page and total, which the
 *   Backend sends for this list.
 * - `reload()` fetches again with the same filters.
 * - While reloading, or when a request fails, the previous rows stay visible.
 *
 * The page never calls the service directly: it only reads this hook.
 */

import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { transactionsService } from '../api/transactionsService'
import type {
  AdminTransaction,
  AdminTransactionsFilters,
  PaginationMeta,
} from '../types/wallet.types'

export type AdminTransactionsStatus = 'loading' | 'success' | 'error'

// The result of one finished request, tagged with the request it belongs to.
interface ResultState {
  key: string
  transactions: AdminTransaction[]
  meta: PaginationMeta | null
  errorMessage: string | null
}

interface UseAdminTransactionsResult {
  status: AdminTransactionsStatus
  transactions: AdminTransaction[]
  // null until the first load succeeds.
  meta: PaginationMeta | null
  // Only set when status is 'error'.
  errorMessage: string | null
  reload: () => void
}

export function useAdminTransactions(
  filters: AdminTransactionsFilters,
): UseAdminTransactionsResult {
  const [result, setResult] = useState<ResultState | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // A stable text key: a new `filters` object on every render must not retrigger the effect.
  const filtersKey = JSON.stringify(filters)
  const requestKey = `${filtersKey}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()
    const currentFilters = JSON.parse(filtersKey) as AdminTransactionsFilters

    transactionsService
      .getTransactions(currentFilters, controller.signal)
      .then((page) => {
        if (controller.signal.aborted) return
        setResult({
          key: requestKey,
          transactions: page.transactions,
          meta: page.meta,
          errorMessage: null,
        })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        setResult((previous) => ({
          key: requestKey,
          // Keep the previous rows and page data visible instead of emptying the list.
          transactions: previous?.transactions ?? [],
          meta: previous?.meta ?? null,
          errorMessage: getErrorMessage(caught),
        }))
      })

    return () => controller.abort()
  }, [filtersKey, requestKey])

  const reload = useCallback(() => {
    setReloadCount((count) => count + 1)
  }, [])

  // Loading is derived: the stored result belongs to an older request (or none yet).
  const isLoading = result === null || result.key !== requestKey

  let status: AdminTransactionsStatus = 'loading'
  if (!isLoading) status = result.errorMessage === null ? 'success' : 'error'

  return {
    status,
    transactions: result?.transactions ?? [],
    meta: result?.meta ?? null,
    errorMessage: !isLoading ? result.errorMessage : null,
    reload,
  }
}