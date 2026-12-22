// The contact form never sends anything: it checks what the visitor wrote and
// turns it into a mailto: link for their own email application.

export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactField = keyof ContactMessage
/** What is wrong with a field; the page words it in its language (contact.errors). */
export type ContactError = 'nameMissing' | 'emailMissing' | 'emailInvalid' | 'messageMissing'
export type ContactErrors = Partial<Record<ContactField, ContactError>>

// Mail clients and browsers truncate very long mailto links.
export const MAX_MAILTO_LENGTH = 1900

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The problem of each field, in the order of the form. */
export function contactErrors(form: ContactMessage): ContactErrors {
  const errors: ContactErrors = {}
  if (!form.name.trim()) errors.name = 'nameMissing'
  if (!form.email.trim()) errors.email = 'emailMissing'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'emailInvalid'
  if (!form.message.trim()) errors.message = 'messageMissing'
  return errors
}

/** A mailto: link; defaultSubject, in the page's language, when the visitor wrote none. */
export function mailtoLink(to: string, form: ContactMessage, defaultSubject: string): string {
  const body = `${form.message.trim()}\n\n--\n${form.name.trim()} <${form.email.trim()}>`
  const query = new URLSearchParams()
  query.set('subject', form.subject.trim() || defaultSubject)
  query.set('body', body.replace(/\r?\n/g, '\r\n'))
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${to}?${query.toString().replace(/\+/g, '%20')}`
}
