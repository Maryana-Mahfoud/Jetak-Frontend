// src/features/wallet/pages/TransactionDetailsPage.tsx

/**
 * The details of one transaction (Super Admin), shown as a receipt.
 *
 * - The id in the URL is checked first: an invalid id shows "Transaction not found" with no request.
 * - The link to the wallet owner's account is built by the router (`getUserPath`), so this
 *   feature never imports from the users feature.
 * - A failed reload keeps the old details on screen and shows the error above them.
 */

import { ArrowLeft, ReceiptText, RefreshCw, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '../../../shared/components/Button'
import { StatePanel } from '../../../shared/components/StatePanel'
import { TransactionDetailsView } from '../components/TransactionDetailsView'
import { WALLET_ROUTES } from '../config/walletRoutes'
import { useTransactionDetails } from '../hooks/useTransactionDetails'

interface TransactionDetailsPageProps {
  // Builds the account page of a user. Passed by the router, which may know several features.
  getUserPath?: (userId: number) => string
}

// Goes back inside the app, or to the transactions list when the page was opened directly.
function useGoBackToList(): () => void {
  const navigate = useNavigate()
  const location = useLocation()

  return () => {
    // "default" means there is no previous page inside the app.
    if (location.key !== 'default') navigate(-1)
    else navigate(WALLET_ROUTES.transactions, { replace: true })
  }
}

interface PageHeaderProps {
  onBack: () => void
  onRefresh?: () => void
  isRefreshing?: boolean
}

function PageHeader({ onBack, onRefresh, isRefreshing = false }: PageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3">
      {/* min-w-0 + truncate: the title shrinks instead of pushing the refresh button out. */}
      <div className="flex min-w-0 items-center gap-3">
        <Button variant="secondary" size="icon" aria-label="Back" onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
        </Button>
        <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">
          Transaction details
        </h1>
      </div>

      {onRefresh !== undefined && (
        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh transaction"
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
    <div
      role="status"
      className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start"
    >
      <span className="sr-only">Loading transaction details</span>
      <div aria-hidden="true" className="h-96 animate-pulse rounded-card bg-jetak-gray" />
      <div aria-hidden="true" className="flex flex-col gap-3">
        <div className="h-6 w-40 animate-pulse rounded bg-jetak-gray" />
        <div className="h-32 animate-pulse rounded-card bg-jetak-gray" />
      </div>
    </div>
  )
}

interface ContentProps {
  id: number
  getUserPath?: (userId: number) => string
}

function TransactionDetailsContent({ id, getUserPath }: ContentProps) {
  const goBack = useGoBackToList()
  const { status, details, errorMessage, reload } = useTransactionDetails(id)

  const isLoading = status === 'loading'

  let body: ReactNode

  if (details === null && isLoading) {
    body = <DetailsSkeleton />
  } else if (details === null) {
    body = (
      <StatePanel
        tone="error"
        icon={<TriangleAlert size={24} />}
        title="Could not load this transaction"
        description={errorMessage ?? 'Something went wrong. Please try again.'}
        action={<Button onClick={reload}>Try again</Button>}
      />
    )
  } else {
    body = (
      <TransactionDetailsView
        details={details}
        userPath={details.user !== undefined ? getUserPath?.(details.user.id) : undefined}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader onBack={goBack} onRefresh={reload} isRefreshing={isLoading} />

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
    </div>
  )
}

export function TransactionDetailsPage({ getUserPath }: TransactionDetailsPageProps) {
  const { id } = useParams()
  const goBack = useGoBackToList()

  const numericId = Number(id)
  const isValidId = Number.isInteger(numericId) && numericId >= 1

  if (!isValidId) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader onBack={goBack} />
        <StatePanel
          icon={<ReceiptText size={24} />}
          title="Transaction not found"
          description="The link you opened does not point to a valid transaction."
          action={
            <Button variant="secondary" onClick={goBack}>
              Back to transactions
            </Button>
          }
        />
      </div>
    )
  }

  return <TransactionDetailsContent id={numericId} getUserPath={getUserPath} />
}