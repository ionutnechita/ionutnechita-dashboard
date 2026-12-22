import { describe, expect, it } from 'vitest'
import { contactErrors, mailtoLink, type ContactMessage } from '../utils/contactForm'

const SUBJECT = 'Mesaj de pe ionutnechita.ro'

const filled: ContactMessage = { name: 'Ana Pop', email: 'ana@example.com', subject: '', message: 'Salut!' }

describe('contactErrors', () => {
  it('accepts a filled form, the subject being optional', () => {
    expect(contactErrors(filled)).toEqual({})
  })

  it('names every empty required field, in the order of the form', () => {
    expect(contactErrors({ name: ' ', email: '', subject: '', message: '\n' }))
      .toEqual({ name: 'nameMissing', email: 'emailMissing', message: 'messageMissing' })
  })

  it.each(['ana', 'ana@', 'ana@example', 'a na@example.com'])('rejects the address %s', (email) => {
    expect(contactErrors({ ...filled, email }).email).toBe('emailInvalid')
  })
})

describe('mailtoLink', () => {
  const parse = (link: string) => {
    const url = new URL(link)
    return { to: url.pathname, subject: url.searchParams.get('subject'), body: url.searchParams.get('body') }
  }

  it('writes to the owner, signed with the visitor\'s name and address', () => {
    expect(parse(mailtoLink('owner@example.com', filled, SUBJECT))).toEqual({
      to: 'owner@example.com',
      subject: SUBJECT,
      body: 'Salut!\r\n\r\n--\r\nAna Pop <ana@example.com>',
    })
  })

  it('keeps the visitor\'s subject, and encodes spaces as %20, not +', () => {
    const link = mailtoLink('owner@example.com', { ...filled, subject: 'O ofertă + o întrebare' }, SUBJECT)
    expect(link).not.toMatch(/\+(?!%)/)
    expect(parse(link).subject).toBe('O ofertă + o întrebare')
  })
})
