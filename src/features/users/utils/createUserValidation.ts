// src/features/users/utils/createUserValidation.ts

/**
 * Form values, validation and conversion for the "Add user" form.
 *
 * The rules mirror the Backend (CreateAdminUserRequest) so most mistakes are caught
 * before sending. The Backend stays the real authority: its messages are mapped back
 * to the fields when it still rejects something (for example a duplicate email).
 *
 * Pure functions: no React, no network.
 */

import type { FieldErrors } from '../../../core/api/apiError'
import { ROLES } from '../../auth/config/roles'
import type { UserStatus } from '../config/userStatuses'
import { USER_STATUSES } from '../config/userStatuses'
import type { CreatableUserRole, CreateUserRequest } from '../types/users.types'

// The only roles the Backend accepts when an admin creates an account.
export const CREATABLE_ROLES: readonly CreatableUserRole[] = [
  ROLES.storeAdmin,
  ROLES.hallAdmin,
  ROLES.deliveryRepresentative,
]

// Everything the user types is a string, even the phone (it can start with a zero).
export interface CreateUserFormValues {
  name: string
  email: string
  phone: string
  password: string
  // Empty until the admin chooses one.
  role: CreatableUserRole | ''
  status: UserStatus
}

export type CreateUserField = 'name' | 'email' | 'phone' | 'password' | 'role'

export type CreateUserFormErrors = Partial<Record<CreateUserField, string>>

export const INITIAL_CREATE_USER_VALUES: CreateUserFormValues = {
  name: '',
  email: '',
  phone: '',
  password: '',
  role: '',
  status: USER_STATUSES.active,
}

// Simple on purpose: something@something.something (the Backend does the strict check).
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCreateUser(values: CreateUserFormValues): CreateUserFormErrors {
  const errors: CreateUserFormErrors = {}

  const name = values.name.trim()
  if (name === '') errors.name = 'Name is required.'
  else if (name.length < 3) errors.name = 'Name must be at least 3 characters.'
  else if (name.length > 255) errors.name = 'Name may not be longer than 255 characters.'

  const email = values.email.trim()
  if (email === '') errors.email = 'Email is required.'
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address.'
  else if (email.length > 255) errors.email = 'Email may not be longer than 255 characters.'

  const phone = values.phone.trim()
  if (phone === '') errors.phone = 'Phone is required.'
  else if (phone.length > 20) errors.phone = 'Phone may not be longer than 20 characters.'

  // The password is not trimmed: spaces can be part of it.
  if (values.password === '') errors.password = 'Password is required.'
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters.'

  if (values.role === '') errors.role = 'Choose a role.'

  return errors
}

export function hasFormErrors(errors: CreateUserFormErrors): boolean {
  return Object.values(errors).some((message) => message !== undefined && message !== '')
}

// Converts validated form values into the request body. Call it only after validation passed.
export function toCreateUserRequest(values: CreateUserFormValues): CreateUserRequest {
  if (values.role === '') throw new Error('The role must be chosen before sending the form.')

  return {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim(),
    password: values.password,
    role: values.role,
    status: values.status,
  }
}

const FORM_FIELDS: readonly CreateUserField[] = ['name', 'email', 'phone', 'password', 'role']

// Takes the first Backend message of each form field. Messages for other keys are ignored here.
export function mapBackendFieldErrors(fieldErrors: FieldErrors | null): CreateUserFormErrors {
  const result: CreateUserFormErrors = {}
  if (fieldErrors === null) return result

  for (const field of FORM_FIELDS) {
    const messages = fieldErrors[field]
    if (messages !== undefined && messages.length > 0) result[field] = messages[0]
  }

  return result
}