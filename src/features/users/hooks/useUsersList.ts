// src/features/users/hooks/useUsersList.ts

/**
 * Loads the users list for the current filters.
 *
 * - Refetches when the filters change and cancels the previous request.
 * - Exposes a simple status: 'loading' | 'success' | 'error'.
 * - `reload()` fetches again with the same filters (use it after delete,
 *   status change or promote).
 *
 * The page never calls the service directly: it only reads this hook.
 */

import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { usersService } from '../api/usersService'
import type { ManagedUser, UsersFilters } from '../types/users.types'

export type UsersListStatus = 'loading' | 'success' | 'error'

// The result of one finished request, tagged with the request it belongs to.
interface ResultState {
  key: string
  users: ManagedUser[]
  errorMessage: string | null
}

interface UseUsersListResult {
  status: UsersListStatus
  users: ManagedUser[]
  // Only set when status is 'error'.
  errorMessage: string | null
  reload: () => void
}

export function useUsersList(filters: UsersFilters): UseUsersListResult {
  const [result, setResult] = useState<ResultState | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  // A stable text key: a new `filters` object on every render must not retrigger the effect.
  const filtersKey = JSON.stringify(filters)
  const requestKey = `${filtersKey}#${reloadCount}`

  useEffect(() => {
    const controller = new AbortController()
    const currentFilters = JSON.parse(filtersKey) as UsersFilters

    usersService
      .getUsers(currentFilters, controller.signal)
      .then((users) => {
        setResult({ key: requestKey, users, errorMessage: null })
      })
      .catch((caught: unknown) => {
        // A cancelled request is not an error: a newer request replaced it.
        if (controller.signal.aborted) return
        // Keep the previous rows visible instead of emptying the table.
        setResult((previous) => ({
          key: requestKey,
          users: previous?.users ?? [],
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

  let status: UsersListStatus = 'loading'
  if (!isLoading) status = result.errorMessage === null ? 'success' : 'error'

  return {
    status,
    users: result?.users ?? [],
    errorMessage: !isLoading ? result.errorMessage : null,
    reload,
  }
}