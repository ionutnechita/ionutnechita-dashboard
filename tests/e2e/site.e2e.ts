import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createServer, request } from 'node:http'
import type { OutgoingHttpHeaders } from 'node:http'
import type { AddressInfo } from 'node:net'
import puppeteer from 'puppeteer-core'
import type { Browser, Page } from 'puppeteer-core'
import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest'

// A key for a Clerk instance that does not exist: nothing here signs in.
const PUBLISHABLE_KEY = `pk_test_${Buffer.from('ci.clerk.accounts.dev$').toString('base64')}`

let server: ChildProcess
let port = 0

async function freePort(): Promise<number> {
  const probe = createServer()
  await new Promise<void>(resolve => probe.listen(0, '127.0.0.1', resolve))
  const { port: free } = probe.address() as AddressInfo
  await new Promise(resolve => probe.close(resolve))
  return free
}

/** Sends the path exactly as written; fetch() would normalise it first. */
function get(path: string, headers: OutgoingHttpHeaders = {}): Promise<{ status: number, headers: Record<string, string | string[] | undefined>, body: string }> {
  return new Promise((resolve, reject) => {
    request({ host: '127.0.0.1', port, path, headers }, (response) => {
      let body = ''
      response.setEncoding('utf8').on('data', chunk => body += chunk)
      response.on('end', () => resolve({ status: response.statusCode ?? 0, headers: response.headers, body }))
    }).on('error', reject).end()
  })
}

beforeAll(async () => {
  if (!existsSync('.output/server/index.mjs')) throw new Error('No build in .output: run npm run build first.')
  port = await freePort()
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: { ...process.env, NODE_ENV: 'production', HOST: '127.0.0.1', PORT: String(port), NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY: PUBLISHABLE_KEY, NUXT_CLERK_SECRET_KEY: 'sk_test_placeholder', NUXT_OWNER_USER_IDS: 'user_owner' },
    stdio: 'ignore',
  })
  await vi.waitFor(async () => {
    if ((await get('/api/health')).status !== 200) throw new Error('The server is not ready.')
  }, { timeout: 20_000, interval: 100 })
})
afterAll(() => {
  server?.kill()
})

describe('private status, from outside', () => {
  it.each([
    '/api/private/status',
    '/api/private/status/',
    '/api/private/status?userId=user_owner',
    '/API/private/status',
    '/api/PRIVATE/status',
    '/api//private/status',
    '//api/private/status',
    '/api/private//status',
    '/api/%70rivate/status',
    '/api/private/%73tatus',
    '/api%2Fprivate%2Fstatus',
    '/api/./private/status',
    '/api/v1/../private/status',
    '/api/private/status;x',
    '/api/private/status%00',
  ])('%s gives nothing away', async (path) => {
    const answer = await get(path)
    expect(answer.status).not.toBe(200)
    expect(answer.body).not.toMatch(/uptimeSeconds|memoryMb|integrations/)
  })

  it.each<[string, OutgoingHttpHeaders]>([
    ['a malformed token', { authorization: 'Bearer x.y.z' }],
    ['an unsigned token', { authorization: `Bearer ${[{ alg: 'none', typ: 'JWT' }, { sub: 'user_owner', exp: 4102444800 }].map(part => Buffer.from(JSON.stringify(part)).toString('base64url')).join('.')}.` }],
    ['a made-up session cookie', { cookie: '__session=x.y.z; __client_uat=1' }],
    ['Clerk status headers', { 'x-clerk-auth-status': 'signed-in', 'x-clerk-auth-token': 'x', 'x-clerk-auth-reason': 'x' }],
  ])('is not opened by %s', async (_name, headers) => {
    const answer = await get('/api/private/status', headers)
    expect([307, 401]).toContain(answer.status)
    expect(answer.body).not.toMatch(/uptimeSeconds|memoryMb|integrations/)
  })
})

describe('pages for a browser without cookies', () => {
  it.each(['/', '/login', '/sign-up', '/confidentialitate'])('%s answers 200 itself', async (path) => {
    expect((await get(path, { accept: 'text/html' })).status).toBe(200)
  })

  it('get a new nonce each time', async () => {
    const nonce = async () => /'nonce-([^']+)'/.exec(String((await get('/')).headers['content-security-policy']))?.[1]
    const [first, second] = [await nonce(), await nonce()]
    expect(first).toBeTruthy()
    expect(second).not.toBe(first)
  })
})

describe('in a browser', () => {
  let browser: Browser
  let page: Page
  const open = async (path: string) => {
    await page.goto(`http://127.0.0.1:${port}${path}`, { waitUntil: 'load' })
    await page.waitForFunction('Boolean(document.querySelector("#__nuxt")?.__vue_app__)')
  }

  beforeAll(async () => {
    const executablePath = [process.env.BROWSER_PATH, '/usr/bin/google-chrome', '/usr/bin/firefox'].find(path => path && existsSync(path))
    if (!executablePath) throw new Error('No browser found: set BROWSER_PATH.')
    browser = await puppeteer.launch({ executablePath, browser: executablePath.includes('firefox') ? 'firefox' : 'chrome', headless: true })
  })
  afterAll(() => browser?.close())
  beforeEach(async () => {
    page = await browser.newPage()
    await page.setViewport({ width: 1280, height: 900 })
  })
  afterEach(() => page.close())

  /** The hosts asked while the page opens and shortly after, this site left out. */
  async function otherHosts(path: string): Promise<string[]> {
    const hosts = new Set<string>()
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol.startsWith('http') && url.port !== String(port)) hosts.add(url.host)
    })
    await open(path)
    await new Promise(resolve => setTimeout(resolve, 1500))
    return [...hosts]
  }

  it.each(['/', '/confidentialitate'])('%s asks no other host and leaves no cookie', async (path) => {
    expect(await otherHosts(path)).toEqual([])
    expect(await page.evaluate(() => document.cookie)).toBe('')
  })

  it('starts Clerk when the visitor goes to the account', async () => {
    expect(await otherHosts('/')).toEqual([])
    const asked = page.waitForRequest(request => request.url().startsWith('https://ci.clerk.accounts.dev/'))
    await page.evaluate(() => document.querySelector<HTMLElement>('header a[href="/account"]')?.click())
    await asked
    await page.waitForFunction(() => location.pathname === '/login' && location.search.includes('redirect=/account'), { timeout: 15_000 })
  })

  it('starts Clerk on the home page for a browser that was signed in', async () => {
    await open('/')
    await page.evaluate(() => { document.cookie = '__client_uat=1766260000; path=/' })
    try {
      expect(await otherHosts('/')).toEqual(['ci.clerk.accounts.dev'])
    }
    finally {
      await page.evaluate(() => { document.cookie = '__client_uat=; path=/; max-age=0' })
    }
  })

  it('blocks a script without the nonce', async () => {
    await open('/')
    const result = await page.evaluate(async () => {
      const blocked: string[] = []
      document.addEventListener('securitypolicyviolation', event => blocked.push(event.violatedDirective))
      const script = document.createElement('script')
      script.textContent = 'document.title = "injected"'
      document.body.append(script)
      await new Promise(resolve => setTimeout(resolve, 300))
      return { title: document.title, blocked }
    })
    expect(result.title).not.toBe('injected')
    expect(result.blocked.length).toBeGreaterThan(0)
  })

  it('follows a footer link from another page to its section', async () => {
    await open('/confidentialitate')
    await page.evaluate(() => document.querySelector<HTMLElement>('footer a[href="/#projects"]')?.click())
    await page.waitForFunction(() => location.pathname === '/' && Math.abs(document.getElementById('projects')?.getBoundingClientRect().top ?? 1e4) < 200)
  })

  it('opens a page at its top and goes back to the old position', async () => {
    await open('/')
    const left = await page.evaluate(async () => {
      scrollTo(0, document.body.scrollHeight)
      await new Promise(resolve => setTimeout(resolve, 300))
      const y = scrollY
      document.querySelector<HTMLElement>('footer a[href="/confidentialitate"]')?.click()
      return y
    })
    expect(left).toBeGreaterThan(1000)
    await page.waitForFunction(() => location.pathname === '/confidentialitate' && scrollY < 5)
    await page.evaluate(() => history.back())
    await page.waitForFunction(y => location.pathname === '/' && Math.abs(scrollY - y) < 150, {}, left)
  })

  it('reveals the whole page in a tall window', async () => {
    await page.setViewport({ width: 1280, height: 1600 })
    await open('/')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        scrollTo(0, y)
        await new Promise(resolve => setTimeout(resolve, 60))
      }
      scrollTo(0, document.body.scrollHeight)
    })
    await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every(element => Number(getComputedStyle(element).opacity) > 0.95))
  })

  it('offers a retry when the sign-in service cannot be reached', async () => {
    await open('/login')
    await page.waitForFunction(() => document.querySelector('[role="alert"]')?.textContent?.includes('Serviciul de autentificare nu răspunde'), { timeout: 20_000 })
  })
})
