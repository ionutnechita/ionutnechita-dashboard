import type { Browser, BrowserContext, HTTPRequest, Page } from 'puppeteer-core'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { accessibilityProblems, CLERK_HOST, launchBrowser, openPage, startSite } from './setup'
import type { Site } from './setup'

interface FakeClerk extends Record<string, unknown> {
  options?: { routerPush: (to: string) => Promise<unknown>, telemetry?: unknown }
  signInAs: (id: string) => void
}
interface FakeWindow {
  Clerk: FakeClerk
  failSignOut?: boolean
  signInProps?: unknown
  clerkProps?: { options?: { localization?: { signIn?: { start?: { title?: string } } } }, appearance?: { variables?: Record<string, string> } }
  switcherProps?: unknown
}

/**
 * Stands in for Clerk's browser script, with the parts @clerk/vue uses. It shows
 * that the site handles a session well, not that Clerk itself works.
 */
function fakeClerk() {
  const w = window as unknown as FakeWindow
  const listeners: ((state: unknown) => void)[] = []
  const state = () => {
    const id = sessionStorage.getItem('fake-user')
    const user = id && {
      id, fullName: 'Ana Test', firstName: 'Ana', lastName: 'Test', username: null, imageUrl: '',
      primaryEmailAddressId: 'e1', primaryEmailAddress: { id: 'e1', emailAddress: 'ana@example.com' },
      emailAddresses: [{ id: 'e1', emailAddress: 'ana@example.com', verification: { status: 'verified' } }],
      // A member of one organization, when a test asks for it.
      organizationMemberships: sessionStorage.getItem('fake-member') ? [{ id: 'm1', role: 'org:member' }] : [],
    }
    const session = user && { id: `sess_${id}`, status: 'active', user, getToken: async () => `token-of-${id}`, lastActiveToken: { jwt: { claims: { sub: id, sid: `sess_${id}` } } } }
    return { client: { sessions: session ? [session] : [] }, user: user || null, session: session || null, organization: null }
  }
  const apply = () => {
    Object.assign(clerk, state())
    for (const listener of listeners) listener(state())
  }
  const clerk: FakeClerk = {
    loaded: false,
    async load(options: FakeClerk['options']) {
      clerk.options = options
      Object.assign(clerk, state(), { loaded: true })
    },
    addListener(listener: (state: unknown) => void) {
      listeners.push(listener)
      listener(state())
      return () => {}
    },
    async signOut({ redirectUrl }: { redirectUrl: string }) {
      if (w.failSignOut) throw new Error('network')
      sessionStorage.removeItem('fake-user')
      apply()
      await clerk.options?.routerPush(redirectUrl)
    },
    signInAs(id: string) {
      sessionStorage.setItem('fake-user', id)
      apply()
    },
    mountSignIn(element: HTMLElement, props: unknown) {
      w.signInProps = props
      element.textContent = 'fake sign-in'
    },
    unmountSignIn() {},
    async __unstable__updateProps(props: FakeWindow['clerkProps']) {
      w.clerkProps = props
    },
    mountOrganizationSwitcher(_element: HTMLElement, props: unknown) { w.switcherProps = props },
    unmountOrganizationSwitcher() {},
  }
  w.Clerk = clerk
}

const STATUS = {
  version: { version: '1', commit: 'abc', builtAt: '2026-01-01T00:00:00Z' },
  uptimeSeconds: 7200,
  memoryMb: 41,
  integrations: [
    { id: 'clerk', name: 'Clerk', configured: true, state: 'ok', latencyMs: 12 },
    { id: 'service-1', name: 'Grafana', configured: true, state: 'down', latencyMs: null },
    { id: 'service-2', name: 'Wiki', configured: false, state: 'unknown', latencyMs: null },
    // Listed without a name: the server leaves it empty.
    { id: 'service-3', name: '', configured: false, state: 'unknown', latencyMs: null },
  ],
}

let site: Site
let browser: Browser
let context: BrowserContext
let page: Page
/** Answers of the private status for this account wait here until the test lets them go. */
let holdFor: string | null
let held: (() => void)[]
let errors: string[]
/** Console messages and failed requests, for the message of a failed wait. */
let log: string[]
/** Set to answer 404 for this site's scripts, as for a tab older than the last deploy, until a page is loaded. */
let deployed = false
/** Set once a test has made scripts gone: the failed loads of the old page are expected. */
let scriptsGone = false
/** The Authorization headers sent to the private status. */
let tokens: (string | undefined)[]

function answer(request: HTTPRequest) {
  const url = new URL(request.url())
  if (url.host === CLERK_HOST && request.isNavigationRequest()) return request.respond({ contentType: 'text/html', body: '<p>Clerk</p>' })
  if (url.host === CLERK_HOST) {
    return request.respond({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: `(${fakeClerk})()` })
  }
  if (request.isNavigationRequest()) deployed = false
  if (deployed && url.pathname.startsWith('/_nuxt/')) return request.respond({ status: 404, body: '' })
  if (url.pathname === '/api/private/status') {
    const token = request.headers().authorization
    tokens.push(token)
    const owner = token === 'Bearer token-of-user_owner'
    const send = () => void request.respond({ status: owner ? 200 : 403, contentType: 'application/json', body: JSON.stringify(owner ? STATUS : { status: 403 }) })
    if (holdFor && token === `Bearer token-of-${holdFor}`) held.push(send)
    else send()
    return
  }
  return request.continue()
}

const text = (selector = 'body') => page.$eval(selector, element => (element as HTMLElement).innerText)
async function waitForText(part: string, selector = 'body') {
  try {
    await page.waitForFunction((s, p) => (document.querySelector(s) as HTMLElement | null)?.innerText.includes(p), { timeout: 10_000 }, selector, part)
  }
  catch (error) {
    const seen = await page.evaluate(() => `${location.href}: ${document.body.innerText.replace(/\s+/g, ' ').slice(0, 300)}`).catch(() => page.url())
    throw new Error(`"${part}" did not appear in ${selector}. ${seen}\n${log.join('\n')}`, { cause: error })
  }
}
const click = (selector: string, label = '') => page.evaluate((s, l) => {
  const element = [...document.querySelectorAll<HTMLElement>(s)].find(item => item.innerText.includes(l))
  if (!element) throw new Error(`Nothing to click: ${s} ${l}`)
  element.click()
}, selector, label)
const waitForPath = (path: string) => page.waitForFunction(p => location.pathname === p, { timeout: 10_000 }, path)

/** Signs in on the login page, reached from a link to the account. */
async function signIn(id: string) {
  await openPage(page, site, '/')
  await click('header a[href="/account"]')
  await waitForText('fake sign-in')
  await page.evaluate(user => (window as unknown as FakeWindow).Clerk.signInAs(user), id)
  await waitForPath('/account')
  await waitForText('ana@example.com', 'main')
}

beforeAll(async () => {
  const [started, launched] = await Promise.allSettled([startSite(), launchBrowser()])
  if (started.status === 'fulfilled') site = started.value
  if (launched.status === 'fulfilled') browser = launched.value
  if (started.status === 'rejected') throw started.reason
  if (launched.status === 'rejected') throw launched.reason
})
afterAll(async () => {
  await browser?.close()
  site?.stop()
})
beforeEach(async () => {
  errors = []
  log = []
  deployed = false
  scriptsGone = false
  tokens = []
  holdFor = null
  held = []
  // A context per test: no cookie or storage carries over to the next one.
  context = await browser.createBrowserContext()
  page = await context.newPage()
  await page.setViewport({ width: 1280, height: 900 })
  // Firefox may report the old page's failed loads of gone scripts after the
  // new load has begun: they are expected then, and anything else still counts.
  page.on('pageerror', (error) => {
    if (!(scriptsGone && /\/_nuxt\/\S+\.js/.test(String(error)))) errors.push(String(error))
  })
  page.on('console', message => log.push(`${message.type()}: ${message.text()}`))
  page.on('requestfailed', request => log.push(`failed: ${request.url()} ${request.failure()?.errorText}`))
  await page.setRequestInterception(true)
  page.on('request', request => void answer(request))
})
afterEach(async () => {
  await context.close()
  expect(errors).toEqual([])
})

describe('with a session', () => {
  it('returns to the requested page after the sign-in', async () => {
    await signIn('user_other')
    const props = JSON.parse(await page.evaluate(() => {
      const { signInProps, switcherProps, clerkProps } = window as unknown as FakeWindow
      return JSON.stringify({ signInProps, switcherProps, clerkProps })
    }))
    expect(props.signInProps).toMatchObject({ forceRedirectUrl: '/account' })
    // Clerk's form speaks Romanian and wears the site's colours (dark theme by default).
    expect(props.clerkProps.options.localization.signIn.start.title).toContain('Autentifică-te')
    expect(props.clerkProps.appearance.variables).toMatchObject({ colorPrimary: '#fb923c' })
    await page.waitForSelector('header a[href="/dashboard"]')
    // Clerk is told to report nothing to its telemetry service.
    expect(await page.evaluate(() => JSON.stringify((window as unknown as FakeWindow).Clerk.options?.telemetry))).toBe('{"disabled":true}')
  })

  it('shows the organization card only to a member of an organization', async () => {
    await signIn('user_other')
    expect(await text('main')).not.toContain('Organizație')
    // Clerk tells the page of the account's new membership.
    await page.evaluate(() => {
      sessionStorage.setItem('fake-member', '1')
      ;(window as unknown as FakeWindow).Clerk.signInAs('user_other')
    })
    await waitForText('Schimbă organizația', 'main')
    const props = await page.evaluate(() => JSON.stringify((window as unknown as FakeWindow).switcherProps))
    expect(JSON.parse(props)).toMatchObject({ afterCreateOrganizationUrl: '/account', afterLeaveOrganizationUrl: '/account' })
  })

  it('opens the login page whatever the letter case of its address', async () => {
    await openPage(page, site, '/Login')
    await waitForText('fake sign-in')
  })

  it('keeps the header on one line on a phone, with the dashboard and sign-out in the menu', async () => {
    await page.setViewport({ width: 390, height: 844 })
    await signIn('user_owner')
    const header = await page.evaluate(() => {
      const shown = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector)
        return !!element && getComputedStyle(element).display !== 'none'
      }
      return {
        nameHeight: document.querySelector('.brand-text')?.getBoundingClientRect().height ?? 0,
        dashboard: shown('header .dashboard-button'),
        signOut: shown('header .logout-button'),
      }
    })
    expect(header.nameHeight).toBeLessThan(40)
    expect(header).toMatchObject({ dashboard: false, signOut: false })
    await page.click('.mobile-menu-button')
    await page.waitForSelector('.mobile-menu .mobile-dashboard-link')
    expect(await text('.mobile-menu')).toContain('Deconectare')
  })

  it('loads the new version when the files of an open tab are gone', async () => {
    await openPage(page, site, '/')
    deployed = true
    scriptsGone = true
    // The server sends a full load of this page through Clerk, which is not here to answer.
    const reload = page.waitForRequest(request => request.isNavigationRequest() && new URL(request.url()).pathname === '/account', { timeout: 10_000 })
    await click('header a[href="/account"]')
    await reload
  })

  it('puts the username and the two names in one row on a wide screen', async () => {
    await page.setViewport({ width: 1024, height: 768 })
    await signIn('user_owner')
    const tops = await page.$$eval('main [data-slot="card"]:has(ul) [data-slot="card-content"] > div > div', boxes => boxes.map(box => Math.round(box.getBoundingClientRect().top)))
    expect(tops).toHaveLength(4)
    expect(new Set(tops.slice(0, 3)).size).toBe(1)
  })

  it('keeps the account page inside a 320 pixel window', async () => {
    await page.setViewport({ width: 320, height: 640 })
    await signIn('user_owner')
    // Each button and link inside the box that holds it.
    const outside = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main button, main a')]
      .filter((element) => {
        const box = element.getBoundingClientRect()
        const holder = element.parentElement!.getBoundingClientRect()
        return box.width > 0 && (box.left < holder.left - 1 || box.right > holder.right + 1)
      })
      .map(element => element.textContent?.trim()))
    expect(outside).toEqual([])
  })

  it('shows where the focus is on the account page in high contrast mode', async ({ skip }) => {
    // Firefox, driven over WebDriver BiDi, cannot emulate forced colours.
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    await signIn('user_owner')
    // Windows' high contrast mode drops box-shadows: a focus ring drawn only
    // with one vanishes. Each stop of the Tab key must keep an outline.
    await page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }])
    const hidden = new Set<string>()
    for (let stop = 0; stop < 30; stop++) {
      await page.keyboard.press('Tab')
      const missing = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null
        if (!element || element === document.body || !element.closest('main')) return null
        const style = getComputedStyle(element)
        return style.outlineStyle === 'none' || style.outlineWidth === '0px' ? element.textContent?.trim() || element.outerHTML.slice(0, 60) : null
      })
      if (missing) hidden.add(missing)
    }
    expect([...hidden]).toEqual([])
  })

  it('marks the open page in the sidebar in high contrast mode', async ({ skip }) => {
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    await signIn('user_owner')
    // There every fill turns to the page's own colour, so the open page's
    // took the sidebar's colour and vanished. It takes the system's highlight.
    await page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }])
    const fills = await page.evaluate(() => ({
      sidebar: getComputedStyle(document.querySelector('[data-sidebar="sidebar"]')!).backgroundColor,
      open: [...document.querySelectorAll('[data-sidebar="menu-button"][aria-current="page"]')]
        .map(link => getComputedStyle(link).backgroundColor),
    }))
    expect(fills.open).toHaveLength(1)
    expect(fills.open[0]).not.toBe(fills.sidebar)
  })

  it('keeps the dashboard inside a 320 pixel window', async () => {
    await page.setViewport({ width: 320, height: 640 })
    await signIn('user_owner')
    await click('header a[href="/dashboard"]')
    await waitForText('Grafana', 'main')
    const outside = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('main *')]
      .filter((element) => {
        const box = element.getBoundingClientRect()
        return box.width > 0 && element.children.length === 0 && element.textContent!.trim() && (box.left < -1 || box.right > innerWidth + 1)
      })
      .map(element => `${element.textContent!.trim().slice(0, 40)} ${Math.round(element.getBoundingClientRect().right)}`))
    expect(outside).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })

  it('names the account link by what it opens: sign-in, then the account', async () => {
    const label = () => page.$eval('header a.account-button', link => link.getAttribute('aria-label'))
    await openPage(page, site, '/')
    expect(await label()).toBe('Autentificare')
    await signIn('user_owner')
    await page.waitForFunction(() => document.querySelector('header a.account-button')?.getAttribute('aria-label') === 'Setările contului')
  })

  it('shows the account and the dashboard in German under /de', async () => {
    await signIn('user_owner')
    // From the header, without a reload: the test's session lives in the page.
    await click('header a.language-link[hreflang="de"]')
    await page.waitForFunction(() => location.pathname === '/de/account' && document.querySelector('main h1')?.textContent?.trim() === 'Konto')
    await click('header a[href="/de/dashboard"]')
    await waitForText('Grafana', 'main')
    const shown = await text('main')
    expect(shown).toContain('Details für den Inhaber')
    expect(shown).toMatch(/Clerk\s+12 ms\s+Funktioniert/)
    expect(shown).toMatch(/Wiki\s+Nicht konfiguriert/)
    expect(shown).toMatch(/Dienst 3\s+Nicht konfiguriert/)
    expect(shown).not.toMatch(/Funcțional|Neconfigurat|Panou/)
    expect(await page.title()).toMatch(/^Dashboard/)
    // The sidebar's own words too, read by screen readers.
    expect(await page.$eval('[data-sidebar="group-label"]', label => label.textContent!.trim())).toBe('Navigation')
    expect(await page.$eval('nav[aria-label="Wo Sie sich befinden"]', nav => nav.textContent!.trim())).toBe('Dashboard')
  })

  it('shows the owner the state of the platform', async () => {
    await signIn('user_owner')
    await click('header a[href="/dashboard"]')
    await waitForText('Grafana', 'main')
    const shown = await text('main')
    expect(shown).toMatch(/Clerk\s+12 ms\s+Funcțional/)
    expect(shown).toMatch(/Grafana\s+Indisponibil/)
    expect(shown).toMatch(/Wiki\s+Neconfigurat/)
    expect(shown).toMatch(/Serviciul 3\s+Neconfigurat/)
    expect(shown).toContain('41 MB')
  })

  it('fits the dashboard below the site header, without a scroll to nowhere', async () => {
    await signIn('user_owner')
    await click('header a[href="/dashboard"]')
    await waitForText('Grafana', 'main')
    const box = await page.evaluate(() => {
      const header = document.querySelector('header')!.getBoundingClientRect()
      const sidebar = document.querySelector('[data-sidebar="sidebar"]')!.getBoundingClientRect()
      return {
        sidebarBelowHeader: sidebar.top >= header.bottom - 1,
        sidebarToBottom: Math.abs(sidebar.bottom - innerHeight) <= 1,
        scroll: document.documentElement.scrollHeight - innerHeight,
      }
    })
    expect(box).toEqual({ sidebarBelowHeader: true, sidebarToBottom: true, scroll: 0 })
  })

  it.each(['dark', 'light'])('has accessible pages in the %s theme', async (theme) => {
    // As a visitor chooses it: the stored choice, read when the page loads.
    // Only on the site's own pages: with the opener policy, Firefox starts a blank document first, whose storage is out of reach.
    await page.evaluateOnNewDocument((value) => { if (location.protocol.startsWith('http')) localStorage.setItem('darkMode', value) }, theme)
    await signIn('user_owner')
    expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(theme === 'dark')
    expect(await accessibilityProblems(page)).toEqual([])
    await click('header a[href="/dashboard"]')
    await waitForText('Grafana', 'main')
    expect(await accessibilityProblems(page)).toEqual([])
  })

  it('tells another account how to become the owner, and nothing else', async () => {
    await signIn('user_other')
    await click('header a[href="/dashboard"]')
    await waitForText('NUXT_OWNER_USER_IDS', 'main')
    expect(await text('main')).toContain('user_other')
    expect(await text('main')).not.toContain('Grafana')
  })

  it('shows nothing of one account to the next one', async () => {
    await signIn('user_owner')
    await click('header a[href="/dashboard"]')
    await waitForText('Grafana', 'main')
    holdFor = 'user_other'
    await page.evaluate(() => (window as unknown as FakeWindow).Clerk.signInAs('user_other'))
    // While the new account's answer is on its way, the old one's data must be gone already.
    await page.waitForFunction(() => document.querySelector('main')?.textContent?.includes('Se încarcă'), { timeout: 10_000 })
    expect(await text('main')).not.toContain('Grafana')
    // The loading text can show a moment before the request leaves the browser.
    await vi.waitFor(() => expect(held).toHaveLength(1), { timeout: 5_000 })
    expect(await text('main')).not.toContain('Grafana')
    for (const release of held) release()
    await waitForText('NUXT_OWNER_USER_IDS', 'main')
    expect(await text('main')).not.toContain('Grafana')
    expect(tokens).toEqual(['Bearer token-of-user_owner', 'Bearer token-of-user_other'])
  })

  it.each([['the account page', 'main button'], ['the header', 'header button[aria-label="Deconectare"]']])('signs out from %s', async (_name, selector) => {
    await signIn('user_other')
    await click(selector, selector.startsWith('main') ? 'Deconectare' : '')
    await waitForPath('/')
    await page.waitForFunction(() => !document.querySelector('header button[aria-label="Deconectare"]'))
    await click('header a[href="/account"]')
    await waitForPath('/login')
  })

  it.each([['the account page', 'main button'], ['the header', 'header button[aria-label="Deconectare"]']])('says so when signing out from %s fails', async (_name, selector) => {
    await signIn('user_other')
    await page.evaluate(() => { (window as unknown as FakeWindow).failSignOut = true })
    await click(selector, selector.startsWith('main') ? 'Deconectare' : '')
    await waitForText('Deconectarea nu a reușit')
    expect(new URL(page.url()).pathname).toBe('/account')
  })
})
