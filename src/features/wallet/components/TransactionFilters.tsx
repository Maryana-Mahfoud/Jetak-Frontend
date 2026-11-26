// src/features/wallet/components/TransactionFilters.tsx

/**
 * The filters of a transaction list: type chips, an optional pair of date fields and a
 * "Clear filters" button. One component serves both screens, because the Backend gives
 * each screen different rules:
 *   Admin list     -> three types, and a date range (from_date / to_date)
 *   My transactions -> only deposit and spend, and no dates
 *
 * It is a display component: it reads nothing from the URL and sends no request. It shows
 * the current values and reports every change with the same shape that
 * updateTransactionsParams accepts, so the page can pass its own `applyChanges` straight in.
 * An empty value ('') means "remove this filter".
 *
 * The date fields are the browser's native date inputs (no library). Their `min` / `max`
 * stop the picker from choosing an end date before the start date.
 */

import { FilterChips } from '../../../shared/components/FilterChips'
import { Button } from '../../../shared/components/Button'
import { TextField } from '../../../shared/components/TextField'
import { TRANSACTION_TYPE_LABELS } from '../config/transactionTypes'
import type { TransactionType } from '../config/transactionTypes'
import type { AdminTransactionsFilters } from '../types/wallet.types'
import { hasActiveTransactionsFilters } from '../utils/transactionsSearchParams'
import type { TransactionsParamChanges } from '../utils/transactionsSearchParams'

interface TransactionFiltersProps {
  // The filters currently applied (already validated by transactionsSearchParams).
  filters: AdminTransactionsFilters
  // The types this screen's endpoint accepts as a filter.
  types: readonly TransactionType[]
  // Show the date range. Off for "My transactions" (that endpoint has no dates).
  showDates?: boolean
  onChange: (changes: TransactionsParamChanges) => void
  onClear: () => void
  className?: string
}

export function TransactionFilters({
  filters,
  types,
  showDates = false,
  onChange,
  onClear,
  className = '',
}: TransactionFiltersProps) {
  const typeOptions = types.map((type) => ({ value: type, label: TRANSACTION_TYPE_LABELS[type] }))

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      <FilterChips
        label="Filter by type"
        options={typeOptions}
        value={filters.type ?? null}
        onChange={(type) => onChange({ type })}
      />

      {showDates && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <TextField
            label="From date"
            type="date"
            value={filters.from_date ?? ''}
            // The picker cannot choose a start date after the end date.
            max={filters.to_date}
            onChange={(event) => onChange({ from_date: event.target.value })}
            className="min-w-0"
          />
          <TextField
            label="To date"
            type="date"
            value={filters.to_date ?? ''}
            // The picker cannot choose an end date before the start date.
            min={filters.from_date}
            onChange={(event) => onChange({ to_date: event.target.value })}
            className="min-w-0"
          />
        </div>
      )}

      {hasActiveTransactionsFilters(filters) && (
        <div>
          <Button variant="secondary" size="sm" onClick={onClear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  )
}