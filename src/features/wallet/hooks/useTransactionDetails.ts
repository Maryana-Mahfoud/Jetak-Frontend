// src/features/wallet/hooks/useTransactionDetails.ts

/**
 * Loads the details of one transaction (Super Admin).
 *
 * - Refetches when the id changes and cancels the previous request.
 * - Exposes a simple status: 'loading' | 'success' | 'error'.
 * - `reload()` fetches again.
 * - Details are returned only for the CURRENT id, so the data of one transaction is never
 *   shown under another one while it loads. While reloading, the details of the same
 *   transaction stay available.
 */

import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { transactionsService } from '../api/transactionsService'
import type { TransactionDetails } from '../types/wallet.types'

export type TransactionDetailsStatus = 'loading' | 'success' | 'error'

// The result of one finished request, tagged with the request it belongs to.
interface ResultState {
  key: string
  details: TransactionDetails | null
  errorMessage: string | null
}

interface UseTransactionDetailsResult {
  status: TransactionDetailsStatus
  // null until the first load succeeds (or when the last result belongs to another transaction).
  details: TransactionDetails | null
  // Only set when status is 'error'.
  errorMessage: string | null
  reload: () => void
}

export function useTransactionDetails(id: number): UseTransactionDetailsResult {
  const [result, setResult] = useState<ResultState | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const requestKey = `${id}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()

    transactionsService
      .getTransactionDetails(id, controller.signal)
      .then((details) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, details, errorMessage: null })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        setResult((previous) => ({
          key: requestKey,
          // Keep the previous details only when they belong to the same transaction.
          details: previous?.details?.id === id ? previous.details : null,
          errorMessage: getErrorMessage(caught),
        }))
      })

    return () => controller.abort()
  }, [id, requestKey])

  const reload = useCallback(() => {
    setReloadCount((count) => count + 1)
  }, [])

  // Loading is derived: the stored result belongs to an older request (or none yet).
  const isLoading = result === null || result.key !== requestKey

  let status: TransactionDetailsStatus = 'loading'
  if (!isLoading) status = result.errorMessage === null ? 'success' : 'error'

  const details = result?.details?.id === id ? result.details : null

  return {
    status,
    details,
    errorMessage: !isLoading ? result.errorMessage : null,
    reload,
  }
}