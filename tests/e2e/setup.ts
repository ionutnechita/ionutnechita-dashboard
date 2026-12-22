import { spawn } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createServer, request } from 'node:http'
import type { OutgoingHttpHeaders } from 'node:http'
import type { AddressInfo } from 'node:net'
import puppeteer from 'puppeteer-core'
import type { Browser, Page } from 'puppeteer-core'
import { vi } from 'vitest'

// A key for a Clerk instance that does not exist. Its host answers, so the tests
// stop or replace every request to it themselves.
export const CLERK_HOST = 'ci.clerk.accounts.dev'
const PUBLISHABLE_KEY = `pk_test_${Buffer.from(`${CLERK_HOST}$`).toString('base64')}`

export interface Answer { status: number, headers: Record<string, string | string[] | undefined>, body: string }

export interface Site {
  port: number
  /** Sends the path exactly as written; fetch() would normalise it first. */
  get: (path: string, headers?: OutgoingHttpHeaders) => Promise<Answer>
  stop: () => void
}

async function freePort(): Promise<number> {
  const probe = createServer()
  await new Promise<void>(resolve => probe.listen(0, '127.0.0.1', resolve))
  const { port } = probe.address() as AddressInfo
  await new Promise(resolve => probe.close(resolve))
  return port
}

/** Runs the build in .output on a free port. */
export async function startSite(): Promise<Site> {
  if (!existsSync('.output/server/index.mjs')) throw new Error('No build in .output: run npm run build first.')
  const port = await freePort()
  const server = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: { ...process.env, NODE_ENV: 'production', HOST: '127.0.0.1', PORT: String(port), NUXT_PUBLIC_CLERK_PUBLISHABLE_KEY: PUBLISHABLE_KEY, NUXT_CLERK_SECRET_KEY: 'sk_test_placeholder', NUXT_OWNER_USER_IDS: 'user_owner' },
    stdio: 'ignore',
  })
  const get: Site['get'] = (path, headers = {}) => new Promise((resolve, reject) => {
    request({ host: '127.0.0.1', port, path, headers }, (response) => {
      let body = ''
      response.setEncoding('utf8').on('data', chunk => body += chunk)
      response.on('end', () => resolve({ status: response.statusCode ?? 0, headers: response.headers, body }))
    }).on('error', reject).end()
  })
  try {
    await vi.waitFor(async () => {
      if ((await get('/api/health')).status !== 200) throw new Error('The server is not ready.')
    }, { timeout: 20_000, interval: 100 })
  }
  catch (error) {
    server.kill()
    throw error
  }
  return { port, get, stop: () => server.kill() }
}

export function launchBrowser(): Promise<Browser> {
  const executablePath = [process.env.BROWSER_PATH, '/usr/bin/google-chrome', '/usr/bin/firefox'].find(path => path && existsSync(path))
  if (!executablePath) throw new Error('No browser found: set BROWSER_PATH.')
  // A Romanian browser, as most visitors': in any other language the site
  // offers that language in a hint, tested on its own.
  return puppeteer.launch({
    executablePath,
    browser: executablePath.includes('firefox') ? 'firefox' : 'chrome',
    headless: true,
    args: executablePath.includes('firefox') ? [] : ['--lang=ro-RO', '--accept-lang=ro-RO'],
    extraPrefsFirefox: { 'intl.accept_languages': 'ro-RO', 'intl.locale.requested': 'ro-RO' },
  })
}

export async function openPage(page: Page, site: Site, path: string): Promise<void> {
  await page.goto(`http://127.0.0.1:${site.port}${path}`, { waitUntil: 'load' })
  // Until hydration ends, a click on a link loads the next page from the server.
  await page.waitForFunction('document.querySelector("#__nuxt")?.__vue_app__?.$nuxt.isHydrating === false')
}

/** Reveals the whole page, then lists what axe finds in it, one line for each element. */
export async function accessibilityProblems(page: Page): Promise<string[]> {
  await page.evaluate(async () => {
    // Two frames at each stop, so that the observer sees everything that passes by.
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      scrollTo({ top: y, behavior: 'instant' })
      await frame()
      await frame()
    }
  })
  // A half-visible text would count as one with too little contrast. Endless animations are left out.
  await page.waitForFunction(() =>
    [...document.querySelectorAll('[data-reveal]')].every(element => getComputedStyle(element).opacity === '1')
    && document.getAnimations().every(animation => animation.playState !== 'running' || animation.effect?.getComputedTiming().endTime === Infinity), { timeout: 10_000 })
  await page.evaluate(readFileSync('node_modules/axe-core/axe.min.js', 'utf8'))
  // What is hidden from screen readers here is decoration, which needs no contrast.
  return JSON.parse(await page.evaluate(`axe.run({ exclude: ['[aria-hidden="true"]'] }, { resultTypes: ['violations'] }).then(({ violations }) =>
    JSON.stringify(violations.flatMap(({ id, nodes }) => nodes.map(node => id + ': ' + node.target.join(' ') + ' ' + (node.any[0]?.message ?? '')))))`) as string)
}
