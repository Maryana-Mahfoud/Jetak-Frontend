// src/features/users/components/StatePanel.tsx

/**
 * Centered message used for the "error" and "empty" states of the users screens.
 */

import type { ReactNode } from 'react'

interface StatePanelProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  tone?: 'neutral' | 'error'
}

export function StatePanel({ icon, title, description, action, tone = 'neutral' }: StatePanelProps) {
  const iconStyles =
    tone === 'error' ? 'bg-red-100 text-red-600' : 'bg-jetak-orange-soft text-jetak-orange'

  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className="flex flex-col items-center gap-3 rounded-card border border-jetak-gray bg-white px-6 py-10 text-center shadow-soft"
    >
      <div
        aria-hidden="true"
        className={`flex h-12 w-12 items-center justify-center rounded-full ${iconStyles}`}
      >
        {icon}
      </div>
      <h2 className="text-lg font-bold text-jetak-navy">{title}</h2>
      <p className="max-w-sm text-sm text-jetak-navy-light">{description}</p>
      {action}
    </div>
  )
}