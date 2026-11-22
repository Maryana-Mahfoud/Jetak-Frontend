// src/features/users/config/userRoutes.ts

/**
 * Paths of the User Management screens.
 *
 * They are built from the Super Admin home route, so if that route changes in
 * roleHomeRoutes.ts these paths follow it. Nothing else in the app should write
 * these strings by hand.
 */

import { getHomeRouteForRole } from '../../auth/config/roleHomeRoutes'
import { ROLES } from '../../auth/config/roles'

// The Super Admin area, for example "/admin".
const ADMIN_HOME = getHomeRouteForRole(ROLES.superAdmin)

export const USERS_ROUTES = {
  list: `${ADMIN_HOME}/users`,
  // The "add user" form. A fixed path wins over ":id" in the router.
  create: `${ADMIN_HOME}/users/new`,
  // Used to build a link to one user: USERS_ROUTES.details(7) -> "/admin/users/7".
  details: (id: number): string => `${ADMIN_HOME}/users/${id}`,
  // Used by the router to declare the details route.
  detailsPattern: `${ADMIN_HOME}/users/:id`,
} as const