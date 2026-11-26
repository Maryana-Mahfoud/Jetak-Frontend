// src/app/layouts/AdminLayout.tsx

/**
 * Shell of every Super Admin screen.
 *
 * - Below 1024px: a floating "capsule" navigation at the bottom of the screen.
 * - From 1024px: a fixed sidebar on the side, painted in the brand orange.
 * Both are drawn from the same NAV_ITEMS list, so adding a page is one line.
 *
 * It lives in the app layer because it combines two features (the auth session
 * and the users routes); only this layer may depend on features.
 */

import { LogOut, Users ,Receipt } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { USERS_ROUTES } from '../../features/users/config/userRoutes'
import { WALLET_ROUTES } from '../../features/wallet/config/walletRoutes'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

// Only screens that really exist belong here.
const NAV_ITEMS: readonly NavItem[] = [
  { to: USERS_ROUTES.list, label: 'Users', icon: Users },
  { to: WALLET_ROUTES.transactions, label: 'Transactions', icon: Receipt },
]

// The sidebar is orange, so its focus ring is navy (an orange ring would be invisible on it).
const SIDEBAR_FOCUS_STYLES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-navy'

// The bottom capsule is white, so the usual orange ring works there.
const CAPSULE_FOCUS_STYLES =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange'

// Text on the orange sidebar is navy (about 5.4:1 contrast); white on orange is only about 2.6:1.
// Active item: a navy pill with white text, so it stands out from the orange.
function getSidebarLinkStyles(isActive: boolean): string {
  return `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition duration-200 ${SIDEBAR_FOCUS_STYLES} ${
    isActive
      ? 'bg-jetak-navy text-white shadow-soft'
      : 'text-jetak-navy hover:bg-white/25'
  }`
}

// Active tab: orange pill with navy text (same look as the reference dashboard).
function getBottomTabStyles(isActive: boolean): string {
  return `flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-xs font-semibold transition duration-200 ${CAPSULE_FOCUS_STYLES} ${
    isActive ? 'bg-jetak-orange text-jetak-navy' : 'text-jetak-navy-light'
  }`
}

export function AdminLayout() {
  const { user, role, logout } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  async function handleLogout(): Promise<void> {
    setIsLoggingOut(true)
    try {
      // The redirect to /login is done by ProtectedRoute when the session ends.
      await logout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    // min-h-dvh follows the visible height on phones (the browser bar can hide and show).
    <div className="min-h-dvh lg:flex">
      {/* Visible only when it receives keyboard focus: jumps over the navigation. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-jetak-navy focus:shadow-popup"
      >
        Skip to content
      </a>

      {/* Sidebar: hidden below 1024px (display:none, so screen readers skip it too). */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-y-auto bg-jetak-orange p-4 text-jetak-navy shadow-soft lg:flex">
        {/*
          Brand logo, as in the official artwork: "Jet" in white, "ak" in light orange,
          and the tagline below. It is a logotype, so it keeps the brand colors
          instead of the navy used for the interface text.
        */}
        <div className="px-3 pb-8 pt-4 text-center">
          <p className="text-4xl font-extrabold leading-none tracking-tight text-white">
            Jet<span className="text-jetak-orange-light">ak</span>
          </p>
          <p className="mt-2 text-xs font-semibold text-white">Order • Relax • We Deliver</p>
        </div>

        <nav aria-label="Main" className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => getSidebarLinkStyles(isActive)}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* mt-auto pushes the account box to the bottom of the sidebar. */}
        <div className="mt-auto border-t border-jetak-navy/15 pt-4">
          <div className="mb-3 min-w-0 rounded-xl bg-white/25 px-3 py-2.5">
            <p className="truncate text-sm font-bold text-jetak-navy">{user?.name}</p>
            <p className="truncate text-xs font-medium text-jetak-navy">{role}</p>
          </div>

          {/* A plain button (not the shared Button) so the focus ring can be navy on the orange. */}
          <button
            type="button"
            disabled={isLoggingOut}
            aria-busy={isLoggingOut}
            onClick={() => void handleLogout()}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-soft ring-1 ring-white/60 transition duration-200 ease-out enabled:hover:-translate-y-0.5 enabled:hover:bg-red-700 enabled:active:translate-y-0 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${SIDEBAR_FOCUS_STYLES}`}
          >
            {isLoggingOut ? (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            ) : (
              <LogOut size={18} aria-hidden="true" />
            )}
            Log out
          </button>
        </div>
      </aside>

      {/* min-w-0: lets this column shrink, so a wide table cannot push the page sideways. */}
      <div className="min-w-0 flex-1">
        {/* Bottom padding keeps the last card above the floating navigation (and the iPhone home bar). */}
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-6 outline-none sm:px-6 lg:px-8 lg:pb-10"
        >
          <Outlet />
        </main>
      </div>

      {/*
        Floating navigation (phones and tablets). The outer layer spans the screen but ignores
        pointer events, so the empty strip beside the capsule never blocks taps on the content.
      */}
      <nav
        aria-label="Main"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="pointer-events-auto mx-auto flex max-w-sm items-center gap-1 rounded-full border border-jetak-gray bg-white/90 p-1.5 shadow-popup backdrop-blur-md">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => getBottomTabStyles(isActive)}>
              <Icon size={20} aria-hidden="true" />
              {label}
            </NavLink>
          ))}

          {/* Red text and icon: log out is the one action that ends the session. */}
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={() => void handleLogout()}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-xs font-semibold text-red-600 transition duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${CAPSULE_FOCUS_STYLES}`}
          >
            <LogOut size={20} aria-hidden="true" />
            Log out
          </button>
        </div>
      </nav>
    </div>
  )
}