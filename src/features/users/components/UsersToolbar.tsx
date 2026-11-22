// src/features/users/components/UsersToolbar.tsx

/**
 * Top row of the users list: search field, "Add user" button and "Sort" button.
 *
 * It only shows values and reports what the user chose. The page owns the real
 * filters and decides what happens (loading, navigation, ...).
 *
 * - Search is debounced: the field updates instantly, but the page is only told
 *   after the user stops typing, so one request is sent instead of one per letter.
 * - The field also follows changes that come from outside (a "Clear filters" button,
 *   the browser back button) without sending them back to the page.
 * - Sorting opens a small dialog (the shared Modal) with the available orders.
 */

import { ArrowUpDown, Check, Search, UserPlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../shared/components/Button'
import { Modal } from '../../../shared/components/Modal'
import { TextField } from '../../../shared/components/TextField'
import type { SortDirection, UserSortField } from '../types/users.types'

// How long the user must stop typing before the search is applied.
const SEARCH_DEBOUNCE_MS = 400

// The Backend default when no sort is sent: newest accounts first.
const DEFAULT_SORT_BY: UserSortField = 'created_at'
const DEFAULT_SORT_DIR: SortDirection = 'desc'

interface SortOption {
  sortBy: UserSortField
  sortDir: SortDirection
  label: string
}

const SORT_OPTIONS: readonly SortOption[] = [
  { sortBy: 'created_at', sortDir: 'desc', label: 'Newest first' },
  { sortBy: 'created_at', sortDir: 'asc', label: 'Oldest first' },
  { sortBy: 'name', sortDir: 'asc', label: 'Name (A to Z)' },
  { sortBy: 'name', sortDir: 'desc', label: 'Name (Z to A)' },
]

interface UsersToolbarProps {
  // The search text currently applied to the list ('' when there is none).
  search: string
  // Called with the trimmed text after the user stops typing (or clears the field).
  onSearchChange: (value: string) => void
  // undefined means "the Backend default".
  sortBy?: UserSortField
  sortDir?: SortDirection
  onSortChange: (sortBy: UserSortField, sortDir: SortDirection) => void
  onAddUser: () => void
}

export function UsersToolbar({
  search,
  onSearchChange,
  sortBy = DEFAULT_SORT_BY,
  sortDir = DEFAULT_SORT_DIR,
  onSortChange,
  onAddUser,
}: UsersToolbarProps) {
  // What the user is typing right now.
  const [draft, setDraft] = useState(search)
  // The last value THIS toolbar reported to the page. It lets us tell the "echo" of our
  // own change (the page sends it back through `search`) from a change made elsewhere.
  const [lastReported, setLastReported] = useState(search)
  const [lastSeenSearch, setLastSeenSearch] = useState(search)
  const [isSortOpen, setIsSortOpen] = useState(false)

  // The applied search changed. If it is not something we reported ourselves, it came from
  // outside (Clear filters, back button): show it in the field. This runs only when the
  // value really changed, so it cannot loop.
  if (search !== lastSeenSearch) {
    setLastSeenSearch(search)
    if (search !== lastReported) {
      setDraft(search)
      setLastReported(search)
    }
  }

  // Always points at the latest callback, so a new function from the page
  // (created on every render) does not restart the debounce timer.
  const onSearchChangeRef = useRef(onSearchChange)
  useEffect(() => {
    onSearchChangeRef.current = onSearchChange
  })

  useEffect(() => {
    const next = draft.trim()
    // Nothing new to report (for example the user only added a trailing space).
    if (next === lastReported) return

    const timer = setTimeout(() => {
      setLastReported(next)
      onSearchChangeRef.current(next)
    }, SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, lastReported])

  function handleClear(): void {
    setDraft('')
    setLastReported('')
    // Clearing is applied right away: no reason to wait.
    onSearchChange('')
  }

  function handleSortSelect(option: SortOption): void {
    onSortChange(option.sortBy, option.sortDir)
    setIsSortOpen(false)
  }

  const isDefaultSort = sortBy === DEFAULT_SORT_BY && sortDir === DEFAULT_SORT_DIR

  return (
    <>
      {/* min-w-0 + flex-1 on the field: it takes the free space and may shrink, so the row never overflows. */}
      <div className="flex items-center gap-2">
        <TextField
          className="min-w-0 flex-1"
          label="Search users"
          hideLabel
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search users"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          startIcon={<Search size={18} />}
          endAdornment={
            draft !== '' ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={handleClear}
                className="flex h-8 w-8 items-center justify-center rounded-full text-jetak-navy-light hover:bg-jetak-gray focus-visible:outline-2 focus-visible:outline-jetak-orange"
              >
                <X size={16} aria-hidden="true" />
              </button>
            ) : undefined
          }
        />

        {/* Below 640px this is a square icon button; the text stays for screen readers. */}
        <Button onClick={onAddUser} className="max-sm:h-11 max-sm:w-11 max-sm:px-0">
          <UserPlus size={18} aria-hidden="true" />
          <span className="max-sm:sr-only">Add user</span>
        </Button>

        <Button
          variant="secondary"
          size="icon"
          aria-label="Sort users"
          onClick={() => setIsSortOpen(true)}
          className="relative"
        >
          <ArrowUpDown size={18} aria-hidden="true" />
          {/* A dot tells the user that a non-default order is active. */}
          {!isDefaultSort && (
            <span
              aria-hidden="true"
              className="absolute end-2 top-2 h-2 w-2 rounded-full bg-jetak-orange"
            />
          )}
        </Button>
      </div>

      <Modal
        open={isSortOpen}
        title="Sort users"
        size="sm"
        onClose={() => setIsSortOpen(false)}
      >
        <div role="radiogroup" aria-label="Sort order" className="-mx-2 mt-1 flex flex-col gap-1">
          {SORT_OPTIONS.map((option) => {
            const isSelected = option.sortBy === sortBy && option.sortDir === sortDir

            return (
              <button
                key={`${option.sortBy}:${option.sortDir}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSortSelect(option)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-3 text-start text-sm font-semibold text-jetak-navy transition duration-200 focus-visible:outline-2 focus-visible:outline-jetak-orange ${
                  isSelected ? 'bg-jetak-orange-soft' : 'hover:bg-jetak-gray-soft'
                }`}
              >
                {option.label}
                {isSelected && (
                  <Check size={18} aria-hidden="true" className="shrink-0 text-jetak-orange" />
                )}
              </button>
            )
          })}
        </div>
      </Modal>
    </>
  )
}