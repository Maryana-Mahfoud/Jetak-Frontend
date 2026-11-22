// src/shared/components/ConfirmDialog.tsx

/**
 * Confirmation dialog built on the shared Modal: a title, a message and two buttons.
 *
 * While `isLoading` the dialog is blocking (no Escape, no backdrop click, no close button),
 * so a running request cannot be abandoned half way. An error message can be shown inside
 * the dialog when the action fails, so the user can read it and try again.
 */

import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'

type ConfirmTone = 'primary' | 'danger'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: ReactNode
  confirmLabel: string
  cancelLabel?: string
  // "danger" paints the confirm button and the icon red (delete, ban).
  tone?: ConfirmTone
  // Optional icon shown above the title.
  icon?: ReactNode
  isLoading?: boolean
  errorMessage?: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'primary',
  icon,
  isLoading = false,
  errorMessage = null,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const isDanger = tone === 'danger'

  // The Modal draws an orange circle around its icon; for danger we draw a red one ourselves.
  const dialogIcon =
    icon !== undefined && isDanger ? (
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        {icon}
      </span>
    ) : (
      icon
    )

  return (
    <Modal
      open={open}
      title={title}
      size="sm"
      icon={dialogIcon}
      iconFramed={!isDanger}
      // No onClose while loading: that makes the modal blocking.
      onClose={isLoading ? undefined : onCancel}
      actions={
        <>
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            isLoading={isLoading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
          <Button variant="secondary" disabled={isLoading} onClick={onCancel}>
            {cancelLabel}
          </Button>
        </>
      }
    >
      <p>{description}</p>

      {errorMessage !== null && (
        <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
    </Modal>
  )
}