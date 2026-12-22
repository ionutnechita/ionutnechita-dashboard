import { describe, expect, it } from 'vitest'
import { profile } from '../shared/content'
import { vcard } from '../shared/vcard'

describe('vcard', () => {
  const card = vcard(profile, { site: 'https://ionutnechita.ro', location: 'Galați, România' })
  const lines = card.split('\r\n')

  it('is a vCard 3.0 with CRLF line ends', () => {
    expect(lines[0]).toBe('BEGIN:VCARD')
    expect(lines[1]).toBe('VERSION:3.0')
    expect(lines.at(-2)).toBe('END:VCARD')
    expect(lines.at(-1)).toBe('')
    expect(card.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/)
  })

  it('holds the same details as the page', () => {
    expect(lines).toContain(`FN:${profile.name}`)
    expect(lines).toContain('N:Nechita;Ionut;;;')
    expect(lines).toContain(`EMAIL;TYPE=INTERNET:${profile.email}`)
    expect(lines).toContain('TEL;TYPE=CELL:+40721578108')
    expect(lines).toContain('ADR:;;;Galați;;;România')
    expect(lines).toContain('URL:https://ionutnechita.ro')
    for (const link of profile.links) expect(lines).toContain(`URL:${link.url}`)
  })

  it('escapes the characters that have a meaning, and folds long lines', () => {
    const odd = vcard({ ...profile, name: 'Ana, Maria; Pop' }, { site: 'https://e.ro', location: 'X' + 'ă'.repeat(60) })
    expect(odd).toContain('FN:Ana\\, Maria\\; Pop')
    for (const line of odd.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(odd).toMatch(/\r\n ă/)
  })
})
