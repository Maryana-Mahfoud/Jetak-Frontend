// src/features/users/pages/UsersListPage.tsx

/**
 * Users list screen (Super Admin).
 *
 * It only combines pieces: the filters live in the URL (see usersSearchParams.ts),
 * the data comes from useUsersList, and every visual part is its own component.
 *
 * Screen states:
 * - first load       -> skeleton
 * - loading again    -> the previous rows stay visible, slightly faded
 * - error            -> message with a "Try again" button
 * - no rows          -> a message that depends on why the list is empty
 */

import {
  Bike,
  Building2,
  GraduationCap,
  RefreshCw,
  SearchX,
  ShieldCheck,
  Store,
  TriangleAlert,
  Users,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { ROLES } from '../../auth/config/roles'
import type { UserRole } from '../../auth/config/roles'
import { Button } from '../../../shared/components/Button'
import { FilterChips } from '../../../shared/components/FilterChips'
import type { FilterChipOption } from '../../../shared/components/FilterChips'
import { StatePanel } from '../../../shared/components/StatePanel'
import { UserCard } from '../components/UserCard'
import { UsersPagination } from '../components/UsersPagination'
import { UsersTable } from '../components/UsersTable'
import { UsersToolbar } from '../components/UsersToolbar'
import { USER_STATUSES, USER_STATUS_LABELS } from '../config/userStatuses'
import type { UserStatus } from '../config/userStatuses'
import { USERS_ROUTES } from '../config/userRoutes'
import { useUsersList } from '../hooks/useUsersList'
import {
  USERS_PAGE_SIZE,
  hasActiveUsersFilters,
  readUsersFilters,
  updateUsersParams,
} from '../utils/usersSearchParams'
import type { UsersParamChanges } from '../utils/usersSearchParams'

const ROLE_OPTIONS: readonly FilterChipOption<UserRole>[] = [
  { value: ROLES.student, label: 'Student', icon: <GraduationCap size={16} /> },
  { value: ROLES.deliveryRepresentative, label: 'Delivery', icon: <Bike size={16} /> },
  { value: ROLES.storeAdmin, label: 'Store Admin', icon: <Store size={16} /> },
  { value: ROLES.hallAdmin, label: 'Hall Admin', icon: <Building2 size={16} /> },
  { value: ROLES.superAdmin, label: 'Super Admin', icon: <ShieldCheck size={16} /> },
]

const STATUS_OPTIONS: readonly FilterChipOption<UserStatus>[] = [
  { value: USER_STATUSES.active, label: USER_STATUS_LABELS.active },
  { value: USER_STATUSES.suspended, label: USER_STATUS_LABELS.suspended },
  { value: USER_STATUSES.banned, label: USER_STATUS_LABELS.banned },
]

// Grey placeholder cards shown during the very first load.
function UsersListSkeleton() {
  return (
    // grid-cols-1 (not just "grid"): the column may shrink, so nothing can push the page wider.
    <div role="status" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <span className="sr-only">Loading users</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="flex items-center gap-3 rounded-card border border-jetak-gray bg-white p-4 shadow-soft"
        >
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-jetak-gray" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-2/3 animate-pulse rounded bg-jetak-gray" />
            <div className="h-3 w-full animate-pulse rounded bg-jetak-gray" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function UsersListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // The URL is the single source of truth for the filters.
  const filters = readUsersFilters(searchParams)
  const { status, users, errorMessage, reload } = useUsersList(filters)

  const page = filters.page ?? 1
  const isLoading = status === 'loading'
  // Loading with nothing to show yet (the hook keeps the previous rows while it reloads).
  const isFirstLoad = isLoading && users.length === 0
  // The Backend sends no total: a full page means there may be one more.
  const hasNextPage = users.length === USERS_PAGE_SIZE
  const hasFilters = hasActiveUsersFilters(filters)
  const showPagination = !isFirstLoad && (page > 1 || users.length > 0)

  function applyChanges(changes: UsersParamChanges, replace = false): void {
    setSearchParams(updateUsersParams(searchParams, changes), { replace })
  }

  function handlePageChange(nextPage: number): void {
    // Page 1 is the default, so it is removed from the URL.
    applyChanges({ page: nextPage === 1 ? null : String(nextPage) })
    window.scrollTo({ top: 0 })
  }

  function handleClearFilters(): void {
    // Sorting is kept: it is a preference, not a filter.
    applyChanges({ search: null, role: null, status: null })
  }

  function handleAddUser(): void {
    navigate(USERS_ROUTES.create)
  }

  const errorBanner =
    status === 'error' ? (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        <p className="min-w-0 flex-1">{errorMessage}</p>
        <Button variant="secondary" size="sm" onClick={reload}>
          Try again
        </Button>
      </div>
    ) : null

  let content: ReactNode

  if (isFirstLoad) {
    content = <UsersListSkeleton />
  } else if (status === 'error' && users.length === 0) {
    content = (
      <StatePanel
        tone="error"
        icon={<TriangleAlert size={24} />}
        title="Could not load users"
        description={errorMessage ?? 'Something went wrong. Please try again.'}
        action={<Button onClick={reload}>Try again</Button>}
      />
    )
  } else if (status === 'success' && users.length === 0) {
    if (page > 1) {
      // Happens after the last page when the total is an exact multiple of the page size.
      content = (
        <StatePanel
          icon={<SearchX size={24} />}
          title="No users on this page"
          description="You reached the end of the list."
          action={
            <Button variant="secondary" onClick={() => handlePageChange(1)}>
              Back to first page
            </Button>
          }
        />
      )
    } else if (hasFilters) {
      content = (
        <StatePanel
          icon={<SearchX size={24} />}
          title="No users found"
          description="No user matches your search or filters."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear filters
            </Button>
          }
        />
      )
    } else {
      content = (
        <StatePanel
          icon={<Users size={24} />}
          title="No users yet"
          description="Accounts will appear here once they are created."
        />
      )
    }
  } else {
    content = (
      <>
        {/* Phones and tablets: cards. grid-cols-1 + min-w-0 keep long emails inside the screen. */}
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
          {users.map((user) => (
            <li key={user.id} className="min-w-0">
              <UserCard user={user} to={USERS_ROUTES.details(user.id)} />
            </li>
          ))}
        </ul>

        {/* From 1024px: table. */}
        <UsersTable
          className="hidden lg:block"
          users={users}
          getUserPath={USERS_ROUTES.details}
        />
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-center justify-between gap-3">
        {/* min-w-0 + truncate: on a very narrow screen the title shrinks instead of pushing the refresh button out. */}
        <div className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jetak-orange-soft text-jetak-orange"
          >
            <Users size={22} />
          </span>
          {/* The darker orange keeps enough contrast on the light page background. */}
          <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">Users</h1>
        </div>

        <Button
          variant="secondary"
          size="icon"
          aria-label="Refresh users"
          disabled={isLoading}
          onClick={reload}
        >
          <RefreshCw size={18} aria-hidden="true" className={isLoading ? 'animate-spin' : ''} />
        </Button>
      </header>

      <UsersToolbar
        search={filters.search ?? ''}
        // Typing replaces the history entry, so the back button is not filled with one entry per search.
        onSearchChange={(value) => applyChanges({ search: value }, true)}
        sortBy={filters.sort_by}
        sortDir={filters.sort_dir}
        onSortChange={(sortBy, sortDir) => applyChanges({ sort_by: sortBy, sort_dir: sortDir })}
        onAddUser={handleAddUser}
      />

      {/* Each row scrolls sideways on its own when the chips do not fit. */}
      <div className="flex flex-col gap-2">
        <FilterChips
          label="Filter by role"
          options={ROLE_OPTIONS}
          value={filters.role ?? null}
          onChange={(role) => applyChanges({ role })}
        />
        <FilterChips
          label="Filter by status"
          options={STATUS_OPTIONS}
          value={filters.status ?? null}
          onChange={(nextStatus) => applyChanges({ status: nextStatus })}
        />
      </div>

      {status === 'success' && users.length > 0 && (
        <p role="status" className="text-sm font-semibold text-jetak-navy-light">
          {users.length} {users.length === 1 ? 'user' : 'users'} on this page
        </p>
      )}

      {errorBanner}

      {/* While reloading, the previous rows stay visible but faded. */}
      <div
        aria-busy={isLoading}
        className={`transition-opacity duration-200 ${isLoading && !isFirstLoad ? 'opacity-60' : ''}`}
      >
        {content}
      </div>

      {showPagination && (
        <UsersPagination
          page={page}
          hasNextPage={hasNextPage}
          onPageChange={handlePageChange}
          disabled={isLoading}
        />
      )}
    </div>
  )
}