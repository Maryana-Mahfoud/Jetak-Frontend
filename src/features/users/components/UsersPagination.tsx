// src/features/users/components/UsersPagination.tsx

/**
 * Previous / Next controls for the users list.
 *
 * It only displays and reports: the page decides whether a next page exists
 * (`hasNextPage`). Today the Backend sends no total, so the page infers it from
 * the number of rows it received; when the Backend adds page data, only the page
 * changes and this component stays exactly as it is.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../../shared/components/Button'

interface UsersPaginationProps {
  // Current page, starting at 1.
  page: number
  hasNextPage: boolean
  onPageChange: (page: number) => void
  // Disables both buttons (for example while a new page is loading).
  disabled?: boolean
  className?: string
}

export function UsersPagination({
  page,
  hasNextPage,
  onPageChange,
  disabled = false,
  className = '',
}: UsersPaginationProps) {
  const hasPreviousPage = page > 1

  return (
    // Small buttons keep the row inside 288px (a 320px screen minus its margins).
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between gap-3 sm:justify-center sm:gap-6 ${className}`}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || !hasPreviousPage}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
        Previous
      </Button>

      {/* aria-live: a screen reader announces the new page number after a change. */}
      <span aria-live="polite" className="text-sm font-semibold text-jetak-navy">
        Page {page}
      </span>

      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || !hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
      </Button>
    </nav>
  )
}