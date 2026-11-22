// src/features/users/pages/CreateUserPage.tsx

/**
 * "Add user" screen (Super Admin): creates a Store Admin, Hall Admin or Delivery account.
 *
 * Mistakes are checked in the browser first (createUserValidation.ts). If the Backend still
 * rejects something (for example an email already in use) its messages are shown under the
 * matching fields. After success the new account's details screen opens.
 */

import { ArrowLeft, Eye, EyeOff, Lock, Mail, Phone, User, UserPlus } from 'lucide-react'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ApiError } from '../../../core/api/apiError'
import { getErrorMessage } from '../../../core/api/getErrorMessage'
import { Button } from '../../../shared/components/Button'
import { TextField } from '../../../shared/components/TextField'
import { usersService } from '../api/usersService'
import { USERS_ROUTES } from '../config/userRoutes'
import { CREATABLE_STATUSES, USER_STATUS_LABELS } from '../config/userStatuses'
import { useGoBack } from '../hooks/useGoBack'
import {
  CREATABLE_ROLES,
  INITIAL_CREATE_USER_VALUES,
  hasFormErrors,
  mapBackendFieldErrors,
  toCreateUserRequest,
  validateCreateUser,
} from '../utils/createUserValidation'
import type {
  CreateUserFormErrors,
  CreateUserFormValues,
} from '../utils/createUserValidation'

/* -------------------------------------------------------------------------- */
/* Small private piece: a single-choice group (used for role and status)      */
/* -------------------------------------------------------------------------- */

interface ChoiceOption<T extends string> {
  value: T
  label: string
}

interface ChoiceGroupProps<T extends string> {
  legend: string
  options: readonly ChoiceOption<T>[]
  value: T | ''
  onChange: (value: T) => void
  error?: string
  disabled?: boolean
}

function ChoiceGroup<T extends string>({
  legend,
  options,
  value,
  onChange,
  error,
  disabled = false,
}: ChoiceGroupProps<T>) {
  const legendId = useId()
  const errorId = `${legendId}-error`
  const hasError = error !== undefined && error !== ''

  return (
    <div>
      <span id={legendId} className="mb-1.5 block text-sm font-semibold text-jetak-navy">
        {legend}
      </span>

      <div
        role="radiogroup"
        aria-labelledby={legendId}
        aria-describedby={hasError ? errorId : undefined}
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const isSelected = option.value === value

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={`inline-flex min-h-11 items-center rounded-xl border px-4 text-sm font-semibold transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-jetak-orange disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? 'border-jetak-orange bg-jetak-orange-soft text-jetak-navy'
                  : 'border-jetak-gray bg-white text-jetak-navy-light hover:border-jetak-orange/40 hover:bg-jetak-gray-soft'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>

      {hasError && (
        <p id={errorId} className="animate-fade-up mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

const ROLE_OPTIONS: readonly ChoiceOption<(typeof CREATABLE_ROLES)[number]>[] =
  CREATABLE_ROLES.map((role) => ({ value: role, label: role }))

const STATUS_OPTIONS = CREATABLE_STATUSES.map((status) => ({
  value: status,
  label: USER_STATUS_LABELS[status],
}))

/* -------------------------------------------------------------------------- */
/* The page                                                                   */
/* -------------------------------------------------------------------------- */

export function CreateUserPage() {
  const navigate = useNavigate()
  const goBack = useGoBack(USERS_ROUTES.list)

  const [values, setValues] = useState<CreateUserFormValues>(INITIAL_CREATE_USER_VALUES)
  const [errors, setErrors] = useState<CreateUserFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  // Updates one field and clears its error message (the user is fixing it).
  function updateField<K extends keyof CreateUserFormValues>(
    field: K,
    value: CreateUserFormValues[K],
  ): void {
    setValues((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => (field in previous ? { ...previous, [field]: undefined } : previous))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault()
    if (isSubmitting) return

    setFormError(null)

    const validationErrors = validateCreateUser(values)
    if (hasFormErrors(validationErrors)) {
      setErrors(validationErrors)
      return
    }
    setErrors({})

    setIsSubmitting(true)
    try {
      const created = await usersService.createUser(toCreateUserRequest(values))
      // Replace this entry, so the back button does not return to a filled form.
      navigate(USERS_ROUTES.details(created.id), { replace: true })
    } catch (caught) {
      const mapped =
        caught instanceof ApiError ? mapBackendFieldErrors(caught.fieldErrors) : {}
      setErrors(mapped)
      // Show the general message when no field could take the Backend's messages.
      if (!hasFormErrors(mapped)) setFormError(getErrorMessage(caught))
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex min-w-0 items-center gap-3">
        <Button variant="secondary" size="icon" aria-label="Back" onClick={goBack}>
          <ArrowLeft size={18} aria-hidden="true" className="rtl:rotate-180" />
        </Button>
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-jetak-orange-soft text-jetak-orange"
        >
          <UserPlus size={22} />
        </span>
        <h1 className="truncate text-2xl font-extrabold text-jetak-orange-dark">Add user</h1>
      </header>

      <form
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
        className="flex w-full max-w-2xl flex-col gap-5 rounded-card border border-jetak-gray bg-white p-5 shadow-soft sm:p-6"
      >
        {formError !== null && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        <TextField
          label="Full name"
          type="text"
          autoComplete="off"
          placeholder="Full name"
          startIcon={<User size={18} />}
          value={values.name}
          error={errors.name}
          disabled={isSubmitting}
          onChange={(event) => updateField('name', event.target.value)}
        />

        {/* Side by side from 640px; stacked on phones so each field has the full width. */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField
            label="Email"
            type="email"
            inputMode="email"
            autoComplete="off"
            placeholder="name@example.com"
            startIcon={<Mail size={18} />}
            value={values.email}
            error={errors.email}
            disabled={isSubmitting}
            onChange={(event) => updateField('email', event.target.value)}
          />
          <TextField
            label="Phone"
            type="tel"
            inputMode="tel"
            autoComplete="off"
            placeholder="Phone number"
            startIcon={<Phone size={18} />}
            value={values.phone}
            error={errors.phone}
            disabled={isSubmitting}
            onChange={(event) => updateField('phone', event.target.value)}
          />
        </div>

        <TextField
          label="Password"
          type={isPasswordVisible ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          startIcon={<Lock size={18} />}
          value={values.password}
          error={errors.password}
          disabled={isSubmitting}
          onChange={(event) => updateField('password', event.target.value)}
          endAdornment={
            <button
              type="button"
              aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-jetak-navy-light hover:bg-jetak-gray focus-visible:outline-2 focus-visible:outline-jetak-orange"
            >
              {isPasswordVisible ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          }
        />

        <ChoiceGroup
          legend="Role"
          options={ROLE_OPTIONS}
          value={values.role}
          error={errors.role}
          disabled={isSubmitting}
          onChange={(role) => updateField('role', role)}
        />

        <ChoiceGroup
          legend="Account status"
          options={STATUS_OPTIONS}
          value={values.status}
          disabled={isSubmitting}
          onChange={(status) => updateField('status', status)}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" disabled={isSubmitting} onClick={goBack}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Create account
          </Button>
        </div>
      </form>
    </div>
  )
}