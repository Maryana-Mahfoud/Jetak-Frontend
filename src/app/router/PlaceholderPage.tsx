/**
 * TEMPORARY page used to test routing and the role guards before the real
 * dashboards exist. It shows who is logged in and offers a logout button.
 * Delete it once every route has its real page.
 *
 * It lives in the app layer because it reads the auth state: the shared layer
 * must not depend on any feature.
 */

import { useState } from 'react'
import { Button } from '../../shared/components/Button'
import { useAuth } from '../../features/auth/hooks/useAuth'

import { Link } from 'react-router'
import { ROLES } from '../../features/auth/config/roles'
import { WALLET_ROUTES } from '../../features/wallet/config/walletRoutes'

interface PlaceholderPageProps {
    title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
    const { user, role, logout } = useAuth()
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    async function handleLogout(): Promise<void> {
        setIsLoggingOut(true)
        try {
        await logout()
        } finally {
        setIsLoggingOut(false)
        }
    }

    return (
    <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md rounded-card bg-white p-8 text-center shadow-soft">
        <h1 className="text-2xl font-bold text-jetak-navy">{title}</h1>
        <p className="mt-2 text-sm text-jetak-navy-light">
            {user?.name} · {role}
        </p>
        {role === ROLES.student && (
            <Link
            to={WALLET_ROUTES.myWallet}
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-jetak-orange px-5 py-3 text-sm font-semibold text-jetak-navy shadow-soft transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange"
            >
            My wallet
            </Link>
        )}
        <Button
            className="mt-3"
            variant="secondary"
            fullWidth
            isLoading={isLoggingOut}
            onClick={() => void handleLogout()}
            >
            تسجيل الخروج
            </Button>
        </div>
        </main>
    )
}