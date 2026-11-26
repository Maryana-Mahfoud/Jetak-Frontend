// src/features/wallet/pages/MyWalletPage.tsx

/**
 * "My wallet": the balance and the transactions of the logged-in user.
 *
 * Standalone page: the student area has no layout yet, so the page brings its own header
 * with a back button. The Backend finds the wallet from the token, so no user id is ever sent.
 *
 * - The URL is the single source of truth for the filters (type and page).
 * - The list has no links and no owner name: a normal user has no details endpoint.
 * - The Backend sends no page data for this list, so "is there a next page" is inferred
 *   from the number of rows (see useMyWallet).
 */

import { ArrowLeft, Receipt, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '../../../shared/components/Button'
import { StatePanel } from '../../../shared/components/StatePanel'
import { getHomeRouteForRole } from '../../auth/config/roleHomeRoutes'
import { ROLES } from '../../auth/config/roles'
import { Pagination } from '../components/Pagination'
import { TransactionFilters } from '../components/TransactionFilters'
import { TransactionList } from '../components/TransactionList'
import { TransactionListSkeleton } from '../components/TransactionListSkeleton'
import { WalletBalanceCard } from '../components/WalletBalanceCard'
import { MY_WALLET_FILTER_TYPES } from '../config/transactionTypes'
import { useMyWallet } from '../hooks/useMyWallet'
import {
  hasActiveTransactionsFilters,
  readMyTransactionsFilters,
  updateTransactionsParams,
} from '../utils/transactionsSearchParams'
import type { TransactionsParamChanges } from '../utils/transactionsSearchParams'

const STUDENT_HOME = getHomeRouteForRole(ROLES.student)

export function MyWalletPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // The URL is the single source of truth for the filters.
  const filters = readMyTransactionsFilters(searchParams)
  const { balance, transactions, reload } = useMyWallet(filters)
  const { status, items, errorMessage, hasNextPage } = transactions

  const page = filters.page ?? 1
  const isListLoading = status === 'loading'
  // Loading with nothing to show yet (the hook keeps the previous rows while it reloads).
  const isFirstLoad = isListLoading && items.length === 0
  const isRefreshing = isListLoading || balance.status === 'loading'
  const hasFilters = hasActiveTransactionsFilters(filters)
  const showPagination = !isFirstLoad && (page > 1 || items.length > 0)

  function applyChanges(changes: TransactionsParamChanges): void {
    setSearchParams(updateTransactionsParams(searchParams, changes))
  }

  function handlePageChange(nextPage: number): void {
    // Page 1 is the default, so it is removed from the URL.
    applyChanges({ page: nextPage === 1 ? null : String(nextPage) })
    window.scrollTo({ top: 0 })
  }

  function handleClearFilters(): void {
    applyChanges({ type: null })
  }

  const errorBanner =
    status === 'error' && items.length > 0 ? (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        <p className="min-w-0 flex-1">{errorMessage}</p>
        <Button variant="secondary" size="sm" onClick={reload}>
          Try again
        </Button>
      </div>
    ) : null

  let content: ReactNode

  if (isFirstLoad) {
    content = <TransactionListSkeleton singleColumn />
  } else if (status === 'error' && items.length === 0) {
    content = (
      <StatePanel
        tone="error"
        icon={<TriangleAlert size={24} />}
        title="Could not load transactions"
        description={errorMessage ?? 'Something went wrong. Please try again.'}
        action={<Button onClick={reload}>Try again</Button>}
      />
    )
  } else if (status === 'success' && items.length === 0) {
    if (page > 1) {
      // Happens after the last page when the total is an exact multiple of the page size.
      content = (
        <StatePanel
          icon={<SearchX size={24} />}
          title="No transactions on this page"
          description="You reached the end of the list."
          action={
            <Button variant="secondary" onClick={() => handlePageChange(1)}>
              Back to first page
            </Button>
          }
        />
      )
    } else if (hasFilters) {
      content = (
        <StatePanel
          icon={<SearchX size={24} />}
          title="No transactions found"
          description="No transaction matches your filter."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear filters
            </Button>
          }
        />
      )
    } else {
      content = (
        <StatePanel
          icon={<Receipt size={24} />}
          title="No transactions yet"
          description="Money added to or taken from your wallet will appear here."
        />
      )
    }
  } else {
    content = <TransactionList transactions={items} singleColumn />
  }

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 px-4 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-6 sm:px-6"
    >
      <header className="flex items-center justify-between gap-3">
        {/* min-w-0 + truncate: the title shrinks instead of pushing the refresh button out. */}
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Back to dashboard"
            onClick={() => navigate(STUDENT_HOME)}
          >
            <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
          </Button>
          <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">My wallet</h1>
        </div>

        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh wallet"
          disabled={isRefreshing}
          onClick={reload}
        >
          <RefreshCw size={18} aria-hidden="true" className={isRefreshing ? 'animate-spin' : ''} />
        </Button>
      </header>

      <WalletBalanceCard
        status={balance.status}
        wallet={balance.wallet}
        errorMessage={balance.errorMessage}
        onRetry={reload}
      />

      <section aria-label="My transactions" className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-jetak-navy">Transactions</h2>

        <TransactionFilters
          filters={filters}
          types={MY_WALLET_FILTER_TYPES}
          onChange={applyChanges}
          onClear={handleClearFilters}
        />

        {errorBanner}

        {/* While reloading, the previous rows stay visible but faded. */}
        <div
          aria-busy={isListLoading}
          className={`transition-opacity duration-200 ${isListLoading && !isFirstLoad ? 'opacity-60' : ''}`}
        >
          {content}
        </div>

        {showPagination && (
          <Pagination
            page={page}
            hasNextPage={hasNextPage}
            onPageChange={handlePageChange}
            disabled={isListLoading}
          />
        )}
      </section>
    </main>
  )
}