import { describe, expect, it } from 'vitest'
import { clerkHost } from '../server/integrations/clerk'
import { addNonce, contentSecurityPolicy } from '../server/utils/csp'

const key = (host: string, kind = 'test') => `pk_${kind}_${Buffer.from(`${host}$`).toString('base64')}`

describe('clerkHost', () => {
  it('reads the host from a key', () => expect(clerkHost(key('clerk.example.com', 'live'))).toBe('clerk.example.com'))

  it.each(['', 'pk_test_', 'nonsense', key('a.com; script-src *'), key('localhost')])('rejects %s', value => expect(clerkHost(value)).toBeNull())
})

describe('contentSecurityPolicy', () => {
  const policy = contentSecurityPolicy('abc', key('clerk.example.com'))
  const scripts = policy.split('; ').find(part => part.startsWith('script-src'))

  it('allows scripts only from this site, Clerk, the challenge and the nonce', () => {
    expect(scripts).toBe('script-src \'self\' \'nonce-abc\' https://clerk.example.com https://challenges.cloudflare.com')
  })

  it('lets no page send Clerk telemetry, whatever the key', () => {
    expect(policy).not.toContain('telemetry')
    expect(contentSecurityPolicy('abc', key('clerk.example.com', 'live'))).not.toContain('telemetry')
  })
})

describe('addNonce', () => {
  it('marks every script tag and nothing else', () => {
    expect(addNonce('<script>a</script><script type="module" src="/x.js"></script><scripted>', 'n'))
      .toBe('<script nonce="n">a</script><script nonce="n" type="module" src="/x.js"></script><scripted>')
  })
})
