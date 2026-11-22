// src/features/users/hooks/useUserDetails.ts

/**
 * Loads the details of one user.
 *
 * - Refetches when the id changes and cancels the previous request.
 * - Exposes a simple status: 'loading' | 'success' | 'error'.
 * - `reload()` fetches again (use it after an action changed the user).
 * - While reloading, the details of the same user stay available.
 */

import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { usersService } from '../api/usersService'
import type { ManagedUserDetails } from '../types/users.types'

export type UserDetailsStatus = 'loading' | 'success' | 'error'

// The result of one finished request, tagged with the request it belongs to.
interface ResultState {
  key: string
  details: ManagedUserDetails | null
  errorMessage: string | null
}

interface UseUserDetailsResult {
  status: UserDetailsStatus
  // null until the first load succeeds (or when the last result belongs to another user).
  details: ManagedUserDetails | null
  // Only set when status is 'error'.
  errorMessage: string | null
  reload: () => void
}

export function useUserDetails(id: number): UseUserDetailsResult {
  const [result, setResult] = useState<ResultState | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  const requestKey = `${id}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()

    usersService
      .getUserDetails(id, controller.signal)
      .then((details) => {
        if (controller.signal.aborted) return
        setResult({ key: requestKey, details, errorMessage: null })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        setResult((previous) => ({
          key: requestKey,
          // Keep the previous details only when they belong to the same user.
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

  let status: UserDetailsStatus = 'loading'
  if (!isLoading) status = result.errorMessage === null ? 'success' : 'error'

  const details = result?.details?.id === id ? result.details : null

  return {
    status,
    details,
    errorMessage: !isLoading ? result.errorMessage : null,
    reload,
  }
}