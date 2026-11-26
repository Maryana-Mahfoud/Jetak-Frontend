// src/features/wallet/hooks/useWalletActions.ts

/**
 * Runs the money operations a Super Admin can do on one user's wallet: deposit and withdraw.
 *
 * Flow (two steps before any request is sent):
 *   open(action)  -> step "form"    (the admin types the amount and a description)
 *   prepare(draft)-> step "confirm" (a summary: operation, amount, user)
 *   confirm()     -> the request is sent. Nothing is sent before this call.
 *
 * Results:
 * - success: the dialog closes and `onSuccess` receives the NEW balance sent by the Backend.
 * - 422 on `amount` or `description` (for example "Insufficient wallet balance..."): back to the
 *   form, with the Backend message under the field, because the admin has to change the value.
 * - any other failure: the message stays inside the confirm step and the dialog stays open.
 *
 * The hook does not reload data or navigate: the screen decides in `onSuccess`.
 * The user id comes from the screen, never from what the admin types.
 */

import { useCallback, useState } from 'react'
import { ApiError } from '../../../core/api/apiError'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { walletService } from '../api/walletService'
import type { WalletAmountRequest } from '../types/wallet.types'

export type WalletAction = 'deposit' | 'withdraw'

// "form" = the admin is typing; "confirm" = the admin is reviewing before sending.
export type WalletActionStep = 'form' | 'confirm'

// What the admin typed, already validated by the dialog.
export interface WalletActionDraft {
  amount: number
  description: string
}

// Backend messages for the two fields of the form (first message of each).
export interface WalletActionFieldErrors {
  amount?: string
  description?: string
}

// What `onSuccess` receives after the Backend accepted the operation.
export interface WalletActionResult {
  action: WalletAction
  amount: number
  // The new balance of the wallet, as sent by the Backend.
  balance: number
}

interface UseWalletActionsOptions {
  userId: number
  onSuccess: (result: WalletActionResult) => void
}

interface UseWalletActionsResult {
  // The operation of the open dialog (null when the dialog is closed).
  action: WalletAction | null
  step: WalletActionStep
  // The values waiting for confirmation (null until `prepare` is called).
  draft: WalletActionDraft | null
  isRunning: boolean
  // A general message shown in the confirm step.
  errorMessage: string | null
  // Backend messages shown under the form fields.
  fieldErrors: WalletActionFieldErrors
  open: (action: WalletAction) => void
  prepare: (draft: WalletActionDraft) => void
  backToForm: () => void
  close: () => void
  confirm: () => Promise<void>
}

// Takes the first Backend message of `amount` and `description`. Returns null when there is none,
// so the caller knows the failure is not about these two fields.
function readFieldErrors(caught: unknown): WalletActionFieldErrors | null {
  if (!(caught instanceof ApiError) || caught.fieldErrors === null) return null

  const result: WalletActionFieldErrors = {}
  const amountMessages = caught.fieldErrors.amount
  const descriptionMessages = caught.fieldErrors.description

  if (amountMessages !== undefined && amountMessages.length > 0) result.amount = amountMessages[0]
  if (descriptionMessages !== undefined && descriptionMessages.length > 0) {
    result.description = descriptionMessages[0]
  }

  return result.amount !== undefined || result.description !== undefined ? result : null
}

export function useWalletActions({
  userId,
  onSuccess,
}: UseWalletActionsOptions): UseWalletActionsResult {
  const [action, setAction] = useState<WalletAction | null>(null)
  const [step, setStep] = useState<WalletActionStep>('form')
  const [draft, setDraft] = useState<WalletActionDraft | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<WalletActionFieldErrors>({})

  // Returns everything to the closed state.
  const reset = useCallback(() => {
    setAction(null)
    setStep('form')
    setDraft(null)
    setErrorMessage(null)
    setFieldErrors({})
  }, [])

  const open = useCallback(
    (nextAction: WalletAction) => {
      reset()
      setAction(nextAction)
    },
    [reset],
  )

  const prepare = useCallback(
    (nextDraft: WalletActionDraft) => {
      if (isRunning) return
      setDraft(nextDraft)
      setErrorMessage(null)
      setFieldErrors({})
      setStep('confirm')
    },
    [isRunning],
  )

  const backToForm = useCallback(() => {
    if (isRunning) return
    setErrorMessage(null)
    setStep('form')
  }, [isRunning])

  const close = useCallback(() => {
    // A running request cannot be cancelled from the dialog.
    if (isRunning) return
    reset()
  }, [isRunning, reset])

  const confirm = useCallback(async () => {
    // Also blocks a double click: a second call while one is running does nothing.
    if (action === null || draft === null || step !== 'confirm' || isRunning) return

    setIsRunning(true)
    setErrorMessage(null)
    setFieldErrors({})

    const description = draft.description.trim()
    const request: WalletAmountRequest = {
      user_id: userId,
      amount: draft.amount,
      // An empty description is left out: the Backend then writes its default text.
      ...(description !== '' ? { description } : {}),
    }

    let balance: number
    try {
      const wallet =
        action === 'deposit'
          ? await walletService.deposit(request)
          : await walletService.withdraw(request)
      balance = wallet.balance
    } catch (caught) {
      const mapped = readFieldErrors(caught)
      if (mapped !== null) {
        // The admin has to change a value: go back to the form with the Backend message.
        setFieldErrors(mapped)
        setStep('form')
      } else {
        setErrorMessage(getErrorMessage(caught))
      }
      setIsRunning(false)
      return
    }

    setIsRunning(false)
    reset()
    onSuccess({ action, amount: draft.amount, balance })
  }, [action, draft, step, isRunning, userId, onSuccess, reset])

  return {
    action,
    step,
    draft,
    isRunning,
    errorMessage,
    fieldErrors,
    open,
    prepare,
    backToForm,
    close,
    confirm,
  }
}