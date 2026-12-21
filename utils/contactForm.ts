// The contact form never sends anything: it checks what the visitor wrote and
// turns it into a mailto: link for their own email application.

export interface ContactMessage {
  name: string
  email: string
  subject: string
  message: string
}

export type ContactField = keyof ContactMessage
export type ContactErrors = Partial<Record<ContactField, string>>

export const DEFAULT_SUBJECT = 'Mesaj de pe ionutnechita.ro'
// Mail clients and browsers truncate very long mailto links.
export const MAX_MAILTO_LENGTH = 1900

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** The problems of each field, in Romanian, in the order of the form. */
export function contactErrors(form: ContactMessage): ContactErrors {
  const errors: ContactErrors = {}
  if (!form.name.trim()) errors.name = 'Scrie-ți numele.'
  if (!form.email.trim()) errors.email = 'Scrie adresa ta de email, ca să-ți pot răspunde.'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'Adresa de email nu pare validă, de exemplu nume@exemplu.ro.'
  if (!form.message.trim()) errors.message = 'Scrie mesajul.'
  return errors
}

export function mailtoLink(to: string, form: ContactMessage): string {
  const body = `${form.message.trim()}\n\n--\n${form.name.trim()} <${form.email.trim()}>`
  const query = new URLSearchParams()
  query.set('subject', form.subject.trim() || DEFAULT_SUBJECT)
  query.set('body', body.replace(/\r?\n/g, '\r\n'))
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${to}?${query.toString().replace(/\+/g, '%20')}`
}
