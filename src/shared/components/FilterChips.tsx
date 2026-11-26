// src/features/users/components/FilterChips.tsx

/**
 * A single-choice row of "chips" used to filter the users list (by role or by status).
 *
 * - One chip is always selected. `null` means "All" (no filter).
 * - The row scrolls horizontally on its own when the chips do not fit,
 *   so it never wraps and never makes the whole page scroll sideways.
 * - Generic: the same component works for roles and for statuses.
 */

import type { MouseEvent, ReactNode } from 'react'

export interface FilterChipOption<T extends string> {
  value: T
  label: string
  // Optional decorative icon (for example a lucide-react icon).
  icon?: ReactNode
}

interface FilterChipsProps<T extends string> {
  // Accessible name of the whole group (read by screen readers, not shown).
  label: string
  options: readonly FilterChipOption<T>[]
  // The selected option, or null for "All".
  value: T | null
  onChange: (value: T | null) => void
  // Text of the first chip, which clears the filter.
  allLabel?: string
  className?: string
}

// "shrink-0 whitespace-nowrap" keeps each chip on one line and stops it from being squeezed.
const CHIP_BASE_STYLES =
  'inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange enabled:active:scale-[0.97]'

// Selected: soft orange with a dark text (better contrast than white on orange).
const CHIP_SELECTED_STYLES = 'border-jetak-orange bg-jetak-orange-soft text-jetak-navy'
const CHIP_IDLE_STYLES =
  'border-jetak-gray bg-white text-jetak-navy-light hover:border-jetak-orange/40 hover:bg-jetak-gray-soft'

// If a chip is half hidden at the edge of the row, bring it fully into view.
// "nearest" means nothing moves when it is already visible (the page never jumps).
function revealChip(event: MouseEvent<HTMLButtonElement>): void {
  event.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest' })
}

export function FilterChips<T extends string>({
  label,
  options,
  value,
  onChange,
  allLabel = 'All',
  className = '',
}: FilterChipsProps<T>) {
  return (
    // min-w-0 + max-w-full: inside a flex/grid parent the row may shrink instead of pushing the page wider.
    // The scrollbar is hidden (it looks heavy on touch screens); dragging and the mouse wheel still work.
    <div
      role="group"
      aria-label={label}
      className={`flex min-w-0 max-w-full gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      <button
        type="button"
        aria-pressed={value === null}
        onClick={(event) => {
          onChange(null)
          revealChip(event)
        }}
        className={`${CHIP_BASE_STYLES} ${value === null ? CHIP_SELECTED_STYLES : CHIP_IDLE_STYLES}`}
      >
        {allLabel}
      </button>

      {options.map((option) => {
        const isSelected = option.value === value

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={(event) => {
              onChange(option.value)
              revealChip(event)
            }}
            className={`${CHIP_BASE_STYLES} ${isSelected ? CHIP_SELECTED_STYLES : CHIP_IDLE_STYLES}`}
          >
            {/* Decorative: the label text already says everything. */}
            {option.icon !== undefined && <span aria-hidden="true">{option.icon}</span>}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}