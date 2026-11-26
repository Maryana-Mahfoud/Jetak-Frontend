// src/features/wallet/components/WalletAmountDialog.tsx

/**
 * The dialog of the two money operations a Super Admin can do on a wallet: deposit and withdraw.
 * Both happen inside ONE dialog, in two steps:
 *
 *   step "form"    -> the admin types the amount and an optional description
 *   step "confirm" -> a summary (operation, amount, user) and the final button
 *
 * Nothing is sent from the form step: "Continue" only validates and moves to the summary.
 * The request is sent when the admin presses the confirm button (see useWalletActions).
 *
 * This is a display component: the page reads useWalletActions and passes its state and
 * commands in. It is built on the shared Modal. While a request is running the dialog is
 * blocking (no Escape, no backdrop click, no close button) and every button is disabled,
 * so a financial request can never be abandoned half way or sent twice.
 *
 * The form state (typed values and errors) lives in the inner component. It exists only while
 * the dialog is open, so it is empty every time the dialog opens, and it survives the trip
 * from the summary back to the form.
 */

import { ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { TextField } from '../../../shared/components/TextField'
import type {
  WalletAction,
  WalletActionDraft,
  WalletActionFieldErrors,
  WalletActionStep,
} from '../hooks/useWalletActions'
import { formatMoney } from '../utils/formatMoney'
import {
  WALLET_AMOUNT_MAX,
  WALLET_AMOUNT_MIN,
  hasWalletAmountErrors,
  sanitizeAmountInput,
  toWalletActionDraft,
  validateWalletAmount,
} from '../utils/walletAmountValidation'
import type { WalletAmountFormErrors } from '../utils/walletAmountValidation'

interface WalletAmountDialogProps {
  // The operation of the open dialog. null keeps the dialog closed.
  action: WalletAction | null
  step: WalletActionStep
  // The values waiting for confirmation (null until the form was submitted).
  draft: WalletActionDraft | null
  isRunning: boolean
  // A general failure shown in the confirm step.
  errorMessage: string | null
  // Backend messages for the form fields (for example "Insufficient wallet balance...").
  fieldErrors: WalletActionFieldErrors
  // The owner of the wallet, shown so the admin can check it is the right account.
  userName: string
  onPrepare: (draft: WalletActionDraft) => void
  onBack: () => void
  onClose: () => void
  onConfirm: () => void
}

// All the wording of each operation lives here, in one place.
interface ActionCopy {
  formTitle: string
  confirmTitle: string
  operationLabel: string
  // What happens when the admin confirms.
  effect: string
  confirmLabel: string
}

// Record<WalletAction, ActionCopy> makes the build fail if a new operation has no wording.
const ACTION_COPY: Record<WalletAction, ActionCopy> = {
  deposit: {
    formTitle: 'Add balance',
    confirmTitle: 'Confirm deposit',
    operationLabel: 'Deposit',
    effect: 'The amount is added to the wallet immediately.',
    confirmLabel: 'Add balance',
  },
  withdraw: {
    formTitle: 'Withdraw balance',
    confirmTitle: 'Confirm withdrawal',
    operationLabel: 'Withdrawal',
    effect: 'The amount is taken from the wallet immediately.',
    confirmLabel: 'Withdraw',
  },
}

interface SummaryRowProps {
  label: string
  children: string
  isStrong?: boolean
}

// One row of the confirm summary. min-w-0 + break-words: a long name or description wraps
// instead of widening the dialog.
function SummaryRow({ label, children, isStrong = false }: SummaryRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-jetak-navy-light">{label}</dt>
      <dd
        className={`min-w-0 break-words text-end text-jetak-navy ${isStrong ? 'text-base font-extrabold tabular-nums' : 'font-semibold'}`}
      >
        {children}
      </dd>
    </div>
  )
}

// Mounted only while the dialog is open (see WalletAmountDialog below).
interface DialogContentProps extends Omit<WalletAmountDialogProps, 'action'> {
  action: WalletAction
}

function DialogContent({
  action,
  step,
  draft,
  isRunning,
  errorMessage,
  fieldErrors,
  userName,
  onPrepare,
  onBack,
  onClose,
  onConfirm,
}: DialogContentProps) {
  const formId = useId()
  const copy = ACTION_COPY[action]
  const Icon = action === 'deposit' ? ArrowDownLeft : ArrowUpRight

  // The form fields are text. When the admin comes back from the summary, they are kept.
  const [amount, setAmount] = useState(draft === null ? '' : String(draft.amount))
  const [description, setDescription] = useState(draft?.description ?? '')
  const [errors, setErrors] = useState<WalletAmountFormErrors>({})
  // A Backend message hides as soon as the admin edits its field.
  const [hasEditedAmount, setHasEditedAmount] = useState(false)
  const [hasEditedDescription, setHasEditedDescription] = useState(false)

  const amountError = errors.amount ?? (hasEditedAmount ? undefined : fieldErrors.amount)
  const descriptionError =
    errors.description ?? (hasEditedDescription ? undefined : fieldErrors.description)

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()

    const values = { amount, description }
    const validationErrors = validateWalletAmount(values)
    if (hasWalletAmountErrors(validationErrors)) {
      setErrors(validationErrors)
      return
    }

    // A new submit can bring new Backend messages, so the "edited" marks start over.
    setErrors({})
    setHasEditedAmount(false)
    setHasEditedDescription(false)
    onPrepare(toWalletActionDraft(values))
  }

  const isFormStep = step === 'form' || draft === null

  return (
    <Modal
      open
      size="sm"
      title={isFormStep ? copy.formTitle : copy.confirmTitle}
      icon={<Icon size={22} aria-hidden="true" />}
      // No onClose while a request runs: that makes the modal blocking.
      onClose={isRunning ? undefined : onClose}
      actions={
        isFormStep ? (
          <>
            <Button type="submit" form={formId}>
              Continue
            </Button>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
          </>
        ) : (
          <>
            <Button
              variant={action === 'withdraw' ? 'danger' : 'primary'}
              isLoading={isRunning}
              onClick={onConfirm}
            >
              {copy.confirmLabel}
            </Button>
            <Button variant="secondary" disabled={isRunning} onClick={onBack}>
              Back
            </Button>
          </>
        )
      }
    >
      {isFormStep ? (
        <form id={formId} noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p>
            Wallet of <span className="font-semibold text-jetak-navy">{userName}</span>
          </p>

          <TextField
            label="Amount"
            // Text, not "number": a number field accepts letters like "e" and rounds silently.
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            error={amountError}
            onChange={(event) => {
              setAmount(sanitizeAmountInput(event.target.value))
              setErrors((previous) => ({ ...previous, amount: undefined }))
              setHasEditedAmount(true)
            }}
          />

          <TextField
            label="Description (optional)"
            type="text"
            autoComplete="off"
            value={description}
            error={descriptionError}
            onChange={(event) => {
              setDescription(event.target.value)
              setErrors((previous) => ({ ...previous, description: undefined }))
              setHasEditedDescription(true)
            }}
          />

          <p className="text-xs text-jetak-navy-light">
            Amount from {formatMoney(WALLET_AMOUNT_MIN)} to {formatMoney(WALLET_AMOUNT_MAX)}.
          </p>
        </form>
      ) : (
        <>
          <dl className="divide-y divide-jetak-gray rounded-xl border border-jetak-gray px-4 text-sm">
            <SummaryRow label="Operation">{copy.operationLabel}</SummaryRow>
            <SummaryRow label="Amount" isStrong>
              {formatMoney(draft.amount)}
            </SummaryRow>
            <SummaryRow label="User">{userName}</SummaryRow>
            <SummaryRow label="Description">
              {draft.description === '' ? 'Default text' : draft.description}
            </SummaryRow>
          </dl>

          <p className="mt-3">{copy.effect}</p>

          {errorMessage !== null && (
            <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {errorMessage}
            </p>
          )}
        </>
      )}
    </Modal>
  )
}

export function WalletAmountDialog({ action, ...rest }: WalletAmountDialogProps) {
  // The inner component exists only while the dialog is open, so its form state starts empty
  // every time and nothing has to be reset by hand.
  if (action === null) return null
  return <DialogContent action={action} {...rest} />
}