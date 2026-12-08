import type { ContactFormData } from '../data/profile'

/**
 * Pure contact-form validation (spec §5.10) — shared by the Contact
 * section and unit-tested under Node. Error strings come from
 * profile.ts so copy stays in the data file.
 */

export interface ContactValues {
  name: string
  email: string
  message: string
  /** Honeypot — humans never fill this; bots do. */
  company: string
}

export type ContactField = 'name' | 'email' | 'message'

export type ContactErrors = Partial<Record<ContactField, string>>

export const MESSAGE_MIN_LENGTH = 10
export const MESSAGE_MAX_LENGTH = 2000

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export function validateContactForm(values: ContactValues, copy: ContactFormData): ContactErrors {
  const errors: ContactErrors = {}
  if (!values.name.trim()) errors.name = copy.errors.nameRequired
  if (!values.email.trim()) errors.email = copy.errors.emailRequired
  else if (!isValidEmail(values.email)) errors.email = copy.errors.emailInvalid
  const message = values.message.trim()
  if (!message) errors.message = copy.errors.messageRequired
  else if (message.length < MESSAGE_MIN_LENGTH) errors.message = copy.errors.messageTooShort
  return errors
}

export function hasErrors(errors: ContactErrors): boolean {
  return Object.keys(errors).length > 0
}
