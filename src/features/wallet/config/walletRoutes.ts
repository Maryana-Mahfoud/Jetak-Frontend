// src/features/wallet/config/walletRoutes.ts

/**
 * Paths of the Wallet & Transactions screens.
 *
 * They are built from the role home routes, so if a home route changes in
 * roleHomeRoutes.ts these paths follow it. Nothing else in the app should write
 * these strings by hand.
 */

import { getHomeRouteForRole } from '../../auth/config/roleHomeRoutes'
import { ROLES } from '../../auth/config/roles'

// The Super Admin area, for example "/admin".
const ADMIN_HOME = getHomeRouteForRole(ROLES.superAdmin)

// The Student area, for example "/student".
const STUDENT_HOME = getHomeRouteForRole(ROLES.student)

export const WALLET_ROUTES = {
  // "My wallet" screen (balance + my transactions). Student only for now.
  myWallet: `${STUDENT_HOME}/wallet`,
  // Every transaction of the platform (Super Admin).
  transactions: `${ADMIN_HOME}/transactions`,
  // Used to build a link to one transaction: WALLET_ROUTES.transactionDetails(7) -> "/admin/transactions/7".
  transactionDetails: (id: number): string => `${ADMIN_HOME}/transactions/${id}`,
  // Used by the router to declare the details route.
  transactionDetailsPattern: `${ADMIN_HOME}/transactions/:id`,
} as const