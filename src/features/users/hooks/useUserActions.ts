// src/features/users/hooks/useUserActions.ts

/**
 * Runs the actions an admin can do on one user: promote to Delivery,
 * change the account status, and delete.
 *
 * Flow: the screen calls `request(action)` -> a confirmation dialog opens
 * (pendingAction is set) -> `confirm()` runs it -> on success `onSuccess` is called,
 * on failure the dialog stays open with the error message.
 *
 * The hook does not reload data or navigate: the screen decides in `onSuccess`.
 */

import { useCallback, useState } from 'react'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { usersService } from '../api/usersService'
import type { UserStatus } from '../config/userStatuses'

export type UserAction =
  | { type: 'promote' }
  | { type: 'status'; status: UserStatus }
  | { type: 'delete' }

interface UseUserActionsOptions {
  userId: number
  onSuccess: (action: UserAction) => void
}

interface UseUserActionsResult {
  // The action waiting for confirmation (null when no dialog should be open).
  pendingAction: UserAction | null
  isRunning: boolean
  errorMessage: string | null
  request: (action: UserAction) => void
  cancel: () => void
  confirm: () => Promise<void>
}

// Maps an action to its service call.
async function runAction(userId: number, action: UserAction): Promise<void> {
  switch (action.type) {
    case 'promote':
      await usersService.promoteToDelivery(userId)
      return
    case 'status':
      await usersService.updateUserStatus(userId, action.status)
      return
    case 'delete':
      await usersService.deleteUser(userId)
      return
  }
}

export function useUserActions({ userId, onSuccess }: UseUserActionsOptions): UseUserActionsResult {
  const [pendingAction, setPendingAction] = useState<UserAction | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const request = useCallback((action: UserAction) => {
    setErrorMessage(null)
    setPendingAction(action)
  }, [])

  const cancel = useCallback(() => {
    // A running request cannot be cancelled from the dialog.
    if (isRunning) return
    setPendingAction(null)
    setErrorMessage(null)
  }, [isRunning])

  const confirm = useCallback(async () => {
    // Also blocks a double click: a second call while one is running does nothing.
    if (pendingAction === null || isRunning) return

    setIsRunning(true)
    setErrorMessage(null)

    try {
      await runAction(userId, pendingAction)
    } catch (caught) {
      setErrorMessage(getErrorMessage(caught))
      setIsRunning(false)
      return
    }

    setIsRunning(false)
    setPendingAction(null)
    onSuccess(pendingAction)
  }, [pendingAction, isRunning, userId, onSuccess])

  return { pendingAction, isRunning, errorMessage, request, cancel, confirm }
}