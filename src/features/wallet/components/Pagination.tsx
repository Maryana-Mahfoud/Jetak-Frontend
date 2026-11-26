// src/features/wallet/components/Pagination.tsx

/**
 * Page navigation for the transaction lists. One component, two modes:
 * - `totalPages` known (the admin list: the Backend sends page data):
 *     Previous, numbered pages with gaps ("1 … 4 5 6 … 12") and Next.
 *     Below 640px the numbers would not fit, so it shows "Page 3 of 12" instead.
 * - `totalPages` unknown (my transactions: the Backend sends no page data):
 *     Previous, "Page N" and Next. The page tells whether a next page exists (`hasNextPage`).
 *
 * It only displays and reports: the page decides everything else.
 */

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../../shared/components/Button'

interface PaginationProps {
  // Current page, starting at 1.
  page: number
  // Known only when the Backend sends page data.
  totalPages?: number
  // Used when `totalPages` is unknown.
  hasNextPage?: boolean
  onPageChange: (page: number) => void
  // Disables every control (for example while a new page is loading).
  disabled?: boolean
  className?: string
}

type PageItem = number | 'gap-start' | 'gap-end'

/**
 * Which numbers to show. Up to 7 pages: all of them. More: the first page, the last page and a
 * small window around the current one, with a gap ("…") where pages are skipped.
 */
function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)

  let start = current - 1
  let end = current + 1
  // Near the edges the window grows, so the row keeps about the same length.
  if (current <= 3) {
    start = 2
    end = 4
  }
  if (current >= total - 2) {
    start = total - 3
    end = total - 1
  }
  start = Math.max(2, start)
  end = Math.min(total - 1, end)

  const items: PageItem[] = [1]
  if (start > 2) items.push('gap-start')
  for (let item = start; item <= end; item += 1) items.push(item)
  if (end < total - 1) items.push('gap-end')
  items.push(total)
  return items
}

const NUMBER_BASE_STYLES =
  'flex h-10 min-w-10 items-center justify-center rounded-xl px-2 text-sm font-semibold tabular-nums transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange disabled:cursor-not-allowed disabled:opacity-60'

export function Pagination({
  page,
  totalPages,
  hasNextPage = false,
  onPageChange,
  disabled = false,
  className = '',
}: PaginationProps) {
  const hasPreviousPage = page > 1
  const hasNext = totalPages === undefined ? hasNextPage : page < totalPages

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between gap-3 sm:justify-center sm:gap-4 ${className}`}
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

      {totalPages === undefined ? (
        // aria-live: a screen reader announces the new page after a change.
        <span aria-live="polite" className="text-sm font-semibold text-jetak-navy">
          Page {page}
        </span>
      ) : (
        <>
          <span aria-live="polite" className="text-sm font-semibold text-jetak-navy sm:hidden">
            Page {page} of {totalPages}
          </span>

          <ol className="hidden items-center gap-1 sm:flex">
            {getPageItems(page, totalPages).map((item) =>
              typeof item === 'number' ? (
                <li key={item}>
                  <button
                    type="button"
                    aria-label={`Page ${item}`}
                    aria-current={item === page ? 'page' : undefined}
                    disabled={disabled}
                    onClick={() => {
                      if (item !== page) onPageChange(item)
                    }}
                    className={`${NUMBER_BASE_STYLES} ${
                      item === page
                        ? 'bg-jetak-navy text-white'
                        : 'text-jetak-navy hover:bg-jetak-orange-soft'
                    }`}
                  >
                    {item}
                  </button>
                </li>
              ) : (
                <li key={item} aria-hidden="true" className="px-1 text-jetak-navy-light">
                  …
                </li>
              ),
            )}
          </ol>
        </>
      )}

      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || !hasNext}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
      </Button>
    </nav>
  )
}