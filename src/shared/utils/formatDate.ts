// src/features/users/utils/formatDate.ts

/**
 * Date helpers shared by the users screens (table, details, activity).
 * Formatters are created once and reused (creating one is the costly part).
 * No library: Intl is built into the browser.
 */

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})

// A date-only value ("2026-05-14") is read as UTC midnight, so it is formatted in UTC.
// Otherwise some time zones would show the previous day.
const DATE_ONLY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// "2026-11-12T21:06:53+00:00" -> "Nov 12, 2026". Shows a dash if there is no valid date.
export function formatDate(value: string | null | undefined): string {
  if (value === null || value === undefined) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return (DATE_ONLY_PATTERN.test(value) ? DATE_ONLY_FORMATTER : DATE_FORMATTER).format(date)
}

// "2026-11-12T21:06:53+00:00" -> "Nov 12, 2026, 9:06 PM". Shows a dash if there is no valid date.
export function formatDateTime(value: string | null | undefined): string {
  if (value === null || value === undefined) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : DATE_TIME_FORMATTER.format(date)
}