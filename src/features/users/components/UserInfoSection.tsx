// src/features/users/components/UserInfoSection.tsx

/**
 * The "Account information" list of the user details: one row per field.
 * Each row is stacked on phones (label above value) and side by side from 640px,
 * so long values such as emails always have room and can wrap.
 */

import { Building2, CalendarDays, DoorOpen, Hash, Layers, Mail, Phone } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import type { ManagedUserDetails } from '../types/users.types'
import { formatDate } from '../../../shared/utils/formatDate'

interface UserInfoSectionProps {
  details: ManagedUserDetails
  className?: string
}

interface InfoRow {
  label: string
  value: string
  icon: LucideIcon
}

// Residence numbers can be null (admin accounts have no housing data). Zero is a real value.
function formatNumber(value: number | null): string {
  return value === null ? '—' : String(value)
}

export function UserInfoSection({ details, className = '' }: UserInfoSectionProps) {
  const titleId = useId()

  const rows: readonly InfoRow[] = [
    { label: 'Email', value: details.email, icon: Mail },
    { label: 'Phone', value: details.phone, icon: Phone },
    { label: 'Building', value: formatNumber(details.residence.building_number), icon: Building2 },
    { label: 'Floor', value: formatNumber(details.residence.floor), icon: Layers },
    { label: 'Room', value: formatNumber(details.residence.room_number), icon: DoorOpen },
    { label: 'Joined', value: formatDate(details.created_at), icon: CalendarDays },
    { label: 'Account ID', value: String(details.id), icon: Hash },
  ]

  return (
    <section
      aria-labelledby={titleId}
      className={`rounded-card border border-jetak-gray bg-white p-5 shadow-soft sm:p-6 ${className}`}
    >
      <h2 id={titleId} className="text-lg font-bold text-jetak-navy">
        Account information
      </h2>

      <dl className="mt-2 divide-y divide-jetak-gray">
        {rows.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-start gap-3 py-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-jetak-orange-soft text-jetak-orange"
            >
              <Icon size={18} />
            </span>

            {/* min-w-0: the text may wrap instead of pushing the row wider than the screen. */}
            <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-4">
              <dt className="text-sm text-jetak-navy-light sm:shrink-0">{label}</dt>
              <dd className="break-words text-sm font-semibold text-jetak-navy sm:text-end">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </section>
  )
}