// src/features/wallet/pages/AdminTransactionsPage.tsx

/**
 * Every transaction of the platform (Super Admin), inside the admin layout.
 *
 * - The URL is the single source of truth for the filters: type, from_date, to_date and page.
 * - Unlike the users list, the Backend sends page data here, so the page shows the real total
 *   and numbered pages.
 * - There is no search and no user filter: the Backend does not support them.
 * - Each card shows the owner of the wallet and opens the details of the transaction.
 */

import { Receipt, RefreshCw, SearchX, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../../shared/components/Button'
import { StatePanel } from '../../../shared/components/StatePanel'
import { Pagination } from '../components/Pagination'
import { TransactionFilters } from '../components/TransactionFilters'
import { TransactionList } from '../components/TransactionList'
import { TransactionListSkeleton } from '../components/TransactionListSkeleton'
import { ADMIN_FILTER_TYPES } from '../config/transactionTypes'
import { WALLET_ROUTES } from '../config/walletRoutes'
import { useAdminTransactions } from '../hooks/useAdminTransactions'
import {
  hasActiveTransactionsFilters,
  readAdminTransactionsFilters,
  updateTransactionsParams,
} from '../utils/transactionsSearchParams'
import type { TransactionsParamChanges } from '../utils/transactionsSearchParams'

export function AdminTransactionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // The URL is the single source of truth for the filters.
  const filters = readAdminTransactionsFilters(searchParams)
  const { status, transactions, meta, errorMessage, reload } = useAdminTransactions(filters)

  const page = filters.page ?? 1
  const isLoading = status === 'loading'
  // Loading with nothing to show yet (the hook keeps the previous rows while it reloads).
  const isFirstLoad = isLoading && transactions.length === 0
  const hasFilters = hasActiveTransactionsFilters(filters)
  const totalPages = meta?.last_page
  const showPagination =
    !isFirstLoad && (page > 1 || (totalPages !== undefined && totalPages > 1))

  function applyChanges(changes: TransactionsParamChanges): void {
    setSearchParams(updateTransactionsParams(searchParams, changes))
  }

  function handlePageChange(nextPage: number): void {
    // Page 1 is the default, so it is removed from the URL.
    applyChanges({ page: nextPage === 1 ? null : String(nextPage) })
    window.scrollTo({ top: 0 })
  }

  function handleClearFilters(): void {
    applyChanges({ type: null, from_date: null, to_date: null })
  }

  const errorBanner =
    status === 'error' && transactions.length > 0 ? (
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
    content = <TransactionListSkeleton />
  } else if (status === 'error' && transactions.length === 0) {
    content = (
      <StatePanel
        tone="error"
        icon={<TriangleAlert size={24} />}
        title="Could not load transactions"
        description={errorMessage ?? 'Something went wrong. Please try again.'}
        action={<Button onClick={reload}>Try again</Button>}
      />
    )
  } else if (status === 'success' && transactions.length === 0) {
    if (page > 1) {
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
          description="No transaction matches your filters."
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
          description="Deposits and withdrawals will appear here."
        />
      )
    }
  } else {
    content = (
      <TransactionList
        transactions={transactions}
        showUser
        getTransactionPath={WALLET_ROUTES.transactionDetails}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        {/* min-w-0 + truncate: the title shrinks instead of pushing the refresh button out. */}
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jetak-orange-soft text-jetak-orange"
          >
            <Receipt size={22} />
          </span>
          <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">Transactions</h1>
        </div>

        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh transactions"
          disabled={isLoading}
          onClick={reload}
        >
          <RefreshCw size={18} aria-hidden="true" className={isLoading ? 'animate-spin' : ''} />
        </Button>
      </header>

      <TransactionFilters
        filters={filters}
        types={ADMIN_FILTER_TYPES}
        showDates
        onChange={applyChanges}
        onClear={handleClearFilters}
      />

      {/* The real total: the Backend sends page data for this list. */}
      {meta !== null && status !== 'error' && transactions.length > 0 && (
        <p role="status" className="text-sm font-semibold text-jetak-navy-light">
          {meta.total} {meta.total === 1 ? 'transaction' : 'transactions'}
        </p>
      )}

      {errorBanner}

      {/* While reloading, the previous rows stay visible but faded. */}
      <div
        aria-busy={isLoading}
        className={`transition-opacity duration-200 ${isLoading && !isFirstLoad ? 'opacity-60' : ''}`}
      >
        {content}
      </div>

      {showPagination && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          disabled={isLoading}
        />
      )}
    </div>
  )
}