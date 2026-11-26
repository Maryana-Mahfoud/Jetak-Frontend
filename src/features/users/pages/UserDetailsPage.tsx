// src/features/users/pages/UserDetailsPage.tsx

/**
- Account details screen (Super Admin): profile, wallet, information, actions and activity.
 *
- The data comes from useUserDetails and the actions from useUserActions. After a status
- change or a promotion the details are loaded again (the Backend response of those
- requests is not used). After a delete the screen returns to the list.
 */

import {
  ArrowLeft,
  Ban,
  Bike,
  RefreshCw,
  Snowflake,
  Trash2,
  TriangleAlert,
  UserCheck,
  UserX,
} from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button } from '../../../shared/components/Button'
import { ConfirmDialog } from '../../../shared/components/ConfirmDialog'
import { useAuth } from '../../auth/hooks/useAuth'
import { StatePanel } from '../../../shared/components/StatePanel'
import { UserActionsSection } from '../components/UserActionsSection'
import { UserActivitySection } from '../components/UserActivitySection'
import { UserInfoSection } from '../components/UserInfoSection'
import { UserProfileCard } from '../components/UserProfileCard'
import { UserWalletCard } from '../components/UserWalletCard'
import { USERS_ROUTES } from '../config/userRoutes'
import { USER_STATUSES, USER_STATUS_LABELS } from '../config/userStatuses'
import { useGoBack } from '../hooks/useGoBack'
import { useUserActions } from '../hooks/useUserActions'
import type { UserAction } from '../hooks/useUserActions'
import { useUserDetails } from '../hooks/useUserDetails'

import { WalletAmountDialog } from '../../wallet/components/WalletAmountDialog'
import { useWalletActions } from '../../wallet/hooks/useWalletActions'
import type { WalletActionResult } from '../../wallet/hooks/useWalletActions'
import { formatMoney } from '../../wallet/utils/formatMoney'

/* -------------------------------------------------------------------------- */
/* Small private pieces (used only by this page)                              */
/* -------------------------------------------------------------------------- */

interface PageHeaderProps {
  title: string
  onBack: () => void
  onRefresh?: () => void
  isRefreshing?: boolean
}

function PageHeader({ title, onBack, onRefresh, isRefreshing = false }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      {/* min-w-0 + truncate: the title shrinks instead of pushing the refresh button out. */}
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="secondary" size="icon" aria-label="Back" onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
        </Button>
        <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">{title}</h1>
      </div>

      {onRefresh !== undefined && (
        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh account"
          disabled={isRefreshing}
          onClick={onRefresh}
        >
          <RefreshCw size={18} aria-hidden="true" className={isRefreshing ? 'animate-spin' : ''} />
        </Button>
      )}
    </header>
  )
}

// Grey placeholder blocks shown during the very first load.
function DetailsSkeleton() {
  return (
    <div role="status" className="grid grid-cols-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
      <span className="sr-only">Loading account details</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="h-64 animate-pulse rounded-card bg-jetak-gray" />
        <div className="h-24 animate-pulse rounded-card bg-jetak-gray" />
      </div>
      <div aria-hidden="true" className="flex flex-col gap-4">
        <div className="h-96 animate-pulse rounded-card bg-jetak-gray" />
        <div className="h-40 animate-pulse rounded-card bg-jetak-gray" />
      </div>
    </div>
  )
}

interface DialogContent {
  title: string
  description: string
  confirmLabel: string
  tone: 'primary' | 'danger'
  icon: ReactNode
}

// Text of the confirmation dialog for each action.
function getDialogContent(action: UserAction, name: string): DialogContent {
  switch (action.type) {
    case 'promote':
      return {
        title: 'Promote to Delivery?',
        description: `${name} will get the Delivery role.`,
        confirmLabel: 'Promote',
        tone: 'primary',
        icon: <Bike size={24} />,
      }
    case 'delete':
      return {
        title: 'Delete account?',
        description: `This permanently deletes ${name} and their wallet. This cannot be undone.`,
        confirmLabel: 'Delete',
        tone: 'danger',
        icon: <Trash2 size={24} />,
      }
    case 'status':
      if (action.status === USER_STATUSES.active) {
        return {
          title: 'Activate account?',
          description: `${name} will be able to log in again.`,
          confirmLabel: 'Activate',
          tone: 'primary',
          icon: <UserCheck size={24} />,
        }
      }
      if (action.status === USER_STATUSES.suspended) {
        return {
          title: 'Freeze account?',
          description: `${name} will be logged out and cannot log in until the account is activated again.`,
          confirmLabel: 'Freeze',
          tone: 'primary',
          icon: <Snowflake size={24} />,
        }
      }
      return {
        title: 'Ban account?',
        description: `${name} will be logged out and cannot log in. You can activate the account again later.`,
        confirmLabel: 'Ban',
        tone: 'danger',
        icon: <Ban size={24} />,
      }
  }
}

// Text of the green notice shown after an action succeeded.
function getSuccessNotice(action: UserAction): string {
  switch (action.type) {
    case 'promote':
      return 'The user was promoted to Delivery.'
    case 'status':
      return `The account status is now "${USER_STATUS_LABELS[action.status]}".`
    case 'delete':
      return 'The account was deleted.'
  }
}

/* -------------------------------------------------------------------------- */
/* The content (rendered only when the id in the URL is valid)                */
/* -------------------------------------------------------------------------- */

function UserDetailsContent({ id }: { id: number }) {
  const navigate = useNavigate()
  const goBack = useGoBack(USERS_ROUTES.list)
  const { user: currentUser } = useAuth()
  const { status, details, errorMessage, reload } = useUserDetails(id)
  const [notice, setNotice] = useState<string | null>(null)

  const actions = useUserActions({
    userId: id,
    onSuccess: (action) => {
      if (action.type === 'delete') {
        navigate(USERS_ROUTES.list, { replace: true })
        return
      }
      setNotice(getSuccessNotice(action))
      reload()
    },
  })

    const walletActions = useWalletActions({
    userId: id,
    onSuccess: (result) => {
      setNotice(getWalletNotice(result))
      // The final balance comes from the Backend: the details are loaded again.
      reload()
    },
  })

  const isLoading = status === 'loading'
  const dialog =
    actions.pendingAction === null
      ? null
      : getDialogContent(actions.pendingAction, details?.name ?? 'this user')

  let body: ReactNode

  if (details === null && isLoading) {
    body = <DetailsSkeleton />
  } else if (details === null) {
    body = (
      <StatePanel
        tone="error"
        icon={<TriangleAlert size={24} />}
        title="Could not load this account"
        description={errorMessage ?? 'Something went wrong. Please try again.'}
        action={<Button onClick={reload}>Try again</Button>}
      />
    )
  } else {
    body = (
      // minmax(0, 1fr): the right column may shrink, so long text never widens the page.
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <UserProfileCard details={details} />
          <UserWalletCard
            wallet={details.wallet}
            canDeposit={details.status === USER_STATUSES.active}
            onDeposit={() => {
              setNotice(null)
              walletActions.open('deposit')
            }}
            onWithdraw={() => {
              setNotice(null)
              walletActions.open('withdraw')
            }}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <UserInfoSection details={details} />
          <UserActionsSection
            details={details}
            currentUserId={currentUser?.id ?? null}
            onRequest={(action) => {
              setNotice(null)
              actions.request(action)
            }}
          />
          <UserActivitySection activityLog={details.activity_log} />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Account details"
        onBack={goBack}
        onRefresh={reload}
        isRefreshing={isLoading}
      />

      {notice !== null && (
        <p
          role="status"
          className="rounded-xl bg-jetak-success-soft px-4 py-3 text-sm font-semibold text-green-800"
        >
          {notice}
        </p>
      )}

      {/* A failed reload keeps the old details on screen and shows the error above them. */}
      {status === 'error' && details !== null && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p className="min-w-0 flex-1">{errorMessage}</p>
          <Button variant="secondary" size="sm" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      {/* While reloading, the previous details stay visible but faded. */}
      <div
        aria-busy={isLoading}
        className={`transition-opacity duration-200 ${isLoading && details !== null ? 'opacity-60' : ''}`}
      >
        {body}
      </div>

      {dialog !== null && (
        <ConfirmDialog
          open
          title={dialog.title}
          description={dialog.description}
          confirmLabel={dialog.confirmLabel}
          tone={dialog.tone}
          icon={dialog.icon}
          isLoading={actions.isRunning}
          errorMessage={actions.errorMessage}
          onConfirm={() => void actions.confirm()}
          onCancel={actions.cancel}
        />
      )}
        <WalletAmountDialog
            action={walletActions.action}
            step={walletActions.step}
            draft={walletActions.draft}
            isRunning={walletActions.isRunning}
            errorMessage={walletActions.errorMessage}
            fieldErrors={walletActions.fieldErrors}
            userName={details?.name ?? 'this user'}
            onPrepare={walletActions.prepare}
            onBack={walletActions.backToForm}
            onClose={walletActions.close}
            onConfirm={() => void walletActions.confirm()}
          />
    </div>
  )
}

// Text of the green notice after a deposit or a withdrawal. The balance is the one the Backend sent.
function getWalletNotice(result: WalletActionResult): string {
  const verb = result.action === 'deposit' ? 'added to' : 'withdrawn from'
  return `${formatMoney(result.amount)} was ${verb} the wallet. The balance is now ${formatMoney(result.balance)}.`
}

/* -------------------------------------------------------------------------- */
/* The page                                                                   */
/* -------------------------------------------------------------------------- */

export function UserDetailsPage() {
  const { id } = useParams()
  const goBack = useGoBack(USERS_ROUTES.list)

  const numericId = Number(id)
  const isValidId = Number.isInteger(numericId) && numericId >= 1

  if (!isValidId) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title="Account details" onBack={goBack} />
        <StatePanel
          icon={<UserX size={24} />}
          title="Account not found"
          description="The link you opened does not point to a valid account."
          action={
            <Button variant="secondary" onClick={goBack}>
              Back to users
            </Button>
          }
        />
      </div>
    )
  }

  return <UserDetailsContent id={numericId} />
}