import { describe, expect, it } from 'vitest'
import { contactErrors, DEFAULT_SUBJECT, mailtoLink, type ContactMessage } from '../utils/contactForm'

const filled: ContactMessage = { name: 'Ana Pop', email: 'ana@example.com', subject: '', message: 'Salut!' }

describe('contactErrors', () => {
  it('accepts a filled form, the subject being optional', () => {
    expect(contactErrors(filled)).toEqual({})
  })

  it('names every empty required field, in the order of the form', () => {
    const errors = contactErrors({ name: ' ', email: '', subject: '', message: '\n' })
    expect(Object.keys(errors)).toEqual(['name', 'email', 'message'])
  })

  it.each(['ana', 'ana@', 'ana@example', 'a na@example.com'])('rejects the address %s', (email) => {
    expect(contactErrors({ ...filled, email }).email).toMatch(/nu pare validă/)
  })
})

describe('mailtoLink', () => {
  const parse = (link: string) => {
    const url = new URL(link)
    return { to: url.pathname, subject: url.searchParams.get('subject'), body: url.searchParams.get('body') }
  }

  it('writes to the owner, signed with the visitor\'s name and address', () => {
    expect(parse(mailtoLink('owner@example.com', filled))).toEqual({
      to: 'owner@example.com',
      subject: DEFAULT_SUBJECT,
      body: 'Salut!\r\n\r\n--\r\nAna Pop <ana@example.com>',
    })
  })

  it('keeps the visitor\'s subject, and encodes spaces as %20, not +', () => {
    const link = mailtoLink('owner@example.com', { ...filled, subject: 'O ofertă + o întrebare' })
    expect(link).not.toMatch(/\+(?!%)/)
    expect(parse(link).subject).toBe('O ofertă + o întrebare')
  })
})
