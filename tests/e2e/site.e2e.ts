import type { OutgoingHttpHeaders } from 'node:http'
import type { Browser, BrowserContext, Page } from 'puppeteer-core'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { accessibilityProblems, CLERK_HOST, launchBrowser, openPage, startSite } from './setup'
import type { Site } from './setup'

let site: Site
const get: Site['get'] = (path, headers) => site.get(path, headers)

beforeAll(async () => {
  site = await startSite()
})
afterAll(() => site?.stop())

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
  it.each(['/', '/login', '/sign-up', '/confidentialitate', '/en', '/de', '/en/privacy', '/de/datenschutz', '/en/login', '/de/sign-up'])('%s answers 200 itself', async (path) => {
    expect((await get(path, { accept: 'text/html' })).status).toBe(200)
  })

  it.each([
    ['/', 'ro-RO', 'https://ionutnechita.ro'],
    ['/en', 'en-US', 'https://ionutnechita.ro/en'],
    ['/de/datenschutz', 'de-DE', 'https://ionutnechita.ro/de/datenschutz'],
  ])('%s names its language, its own address and the other languages', async (path, lang, canonical) => {
    const page = (await get(path)).body
    expect(page).toMatch(new RegExp(`<html[^>]* lang="${lang}"`))
    expect(page).toMatch(new RegExp(`rel="canonical" href="${canonical}"`))
    const alternates = [...page.matchAll(/rel="alternate" href="([^"]*)" hreflang="(ro|en|de|x-default)"/g)].map(match => `${match[2]} ${match[1]}`)
    const twin = (ro: string, en: string, de: string) => [`x-default ${ro}`, `ro ${ro}`, `en ${en}`, `de ${de}`]
    expect(alternates).toEqual(path === '/de/datenschutz'
      ? twin('https://ionutnechita.ro/confidentialitate', 'https://ionutnechita.ro/en/privacy', 'https://ionutnechita.ro/de/datenschutz')
      : twin('https://ionutnechita.ro', 'https://ionutnechita.ro/en', 'https://ionutnechita.ro/de'))
  })

  it('describes the person in the page\'s language, for search engines', async () => {
    const person = async (path: string) => {
      const page = (await get(path)).body
      return {
        description: /<meta name="description" content="([^"]*)"/.exec(page)?.[1],
        data: JSON.parse(/<script[^>]* type="application\/ld\+json"[^>]*>([^<]*)<\/script>/.exec(page)![1]!),
      }
    }
    const german = await person('/de')
    expect(german.description).toMatch(/^Die persönliche Seite von Ionut Nechita: Profil, .* und Kontaktdaten\.$/)
    expect(german.data).toMatchObject({ '@type': 'Person', 'name': 'Ionut Nechita', 'description': expect.stringMatching(/^Softwareentwickler/) })
    expect((await person('/')).data.description).toMatch(/^Dezvoltator software/)
  })

  it.each([
    ['/de/nicht-da', 404, 'de-DE', 'Seite nicht gefunden'],
    ['/en/nope', 404, 'en-US', 'Page not found'],
    ['/en/privacy', 200, 'en-US', 'Privacy policy'],
    ['/de/datenschutz', 200, 'de-DE', 'Datenschutzerklärung'],
  ])('%s answers %i in its language', async (path, status, lang, heading) => {
    const answer = await get(path, { accept: 'text/html' })
    expect(answer.status).toBe(status)
    expect(answer.body).toMatch(new RegExp(`<html[^>]* lang="${lang}"`))
    expect(/<h1[^>]*>\s*([^<]*?)\s*<\/h1>/.exec(answer.body)?.[1]).toBe(heading)
  })

  it('lists every public page in every language in the sitemap', async () => {
    const sitemap = (await get('/sitemap.xml')).body
    expect([...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(match => match[1])).toEqual([
      'https://ionutnechita.ro/', 'https://ionutnechita.ro/en', 'https://ionutnechita.ro/de',
      'https://ionutnechita.ro/confidentialitate', 'https://ionutnechita.ro/en/privacy', 'https://ionutnechita.ro/de/datenschutz',
    ])
    expect(sitemap).toContain('<xhtml:link rel="alternate" hreflang="de" href="https://ionutnechita.ro/de/datenschutz"/>')
  })

  it('/ describes the person for search engines', async () => {
    const json = /<script[^>]*type="application\/ld\+json"[^>]*>(.+?)<\/script>/.exec((await get('/')).body)?.[1]
    expect(JSON.parse(json ?? 'null')).toMatchObject({ '@type': 'Person', name: 'Ionut Nechita', url: 'https://ionutnechita.ro' })
  })

  it('offers an icon and a manifest for a phone\'s home screen', async () => {
    const page = (await get('/')).body
    expect(page).toContain('<link rel="apple-touch-icon" href="/apple-touch-icon.png">')
    expect(page).toContain('<link rel="manifest" href="/site.webmanifest">')
    const manifest = await get('/site.webmanifest')
    expect(manifest.headers['content-type']).toMatch(/^application\/manifest\+json/)
    const icons = (JSON.parse(manifest.body) as { icons: { src: string }[] }).icons.map(icon => icon.src)
    for (const path of ['/apple-touch-icon.png', ...icons]) {
      const answer = await get(path)
      expect([path, answer.status, answer.headers['content-type']]).toEqual([path, 200, 'image/png'])
    }
  })

  it('offers the contact details as a card for a phone\'s contacts', async () => {
    expect((await get('/')).body).toMatch(/<a href="\/contact\.vcf" download="ionut-nechita\.vcf"/)
    const card = await get('/contact.vcf')
    expect([card.status, card.headers['content-type'], card.headers['content-disposition']])
      .toEqual([200, 'text/vcard; charset=utf-8', 'attachment; filename="ionut-nechita.vcf"'])
    expect(card.body).toMatch(/^BEGIN:VCARD\r\nVERSION:3\.0\r\n/)
    expect(card.body).toContain('\r\nFN:Ionut Nechita\r\n')
    expect(card.body).toContain('\r\nADR:;;;Galați;;;România\r\nURL:https://ionutnechita.ro\r\n')
  })

  it('offers the card in the page\'s language', async () => {
    expect((await get('/de')).body).toMatch(/<a href="\/contact\.vcf\?lang=de" download="ionut-nechita\.vcf"/)
    const german = (await get('/contact.vcf?lang=de')).body
    expect(german).toContain('\r\nADR:;;;Galați;;;Rumänien\r\nURL:https://ionutnechita.ro/de\r\n')
    // Anything else gets the Romanian card.
    expect((await get('/contact.vcf?lang=fr')).body).toContain('\r\nADR:;;;Galați;;;România\r\n')
  })

  it('/.well-known/security.txt names a contact and a date in the future', async () => {
    const answer = await get('/.well-known/security.txt')
    expect(answer.status).toBe(200)
    expect(answer.headers['content-type']).toMatch(/^text\/plain/)
    expect(answer.body).toMatch(/^Contact: mailto:\S+@\S+$/m)
    expect(Date.parse(/^Expires: (\S+)$/m.exec(answer.body)?.[1] ?? '')).toBeGreaterThan(Date.now())
  })

  it.each(['/', '/de/datenschutz', '/login', '/nu-exista'])('%s keeps the windows of other sites apart', async (path) => {
    expect((await get(path, { accept: 'text/html' })).headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups')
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
  let context: BrowserContext
  let page: Page
  const open = (path: string) => openPage(page, site, path)

  beforeAll(async () => {
    browser = await launchBrowser()
  })
  afterAll(() => browser?.close())
  // A context per test: no cookie or storage carries over to the next one.
  beforeEach(async () => {
    context = await browser.createBrowserContext()
    page = await context.newPage()
    await page.setViewport({ width: 1280, height: 900 })
    // Clerk's host is real; here it must be out of reach. Listeners still see the request.
    await page.setRequestInterception(true)
    page.on('request', request => void (new URL(request.url()).host === CLERK_HOST ? request.abort('namenotresolved') : request.continue()))
  })
  afterEach(() => context.close())

  /** The hosts asked while the page opens and shortly after, this site left out. */
  async function otherHosts(path: string): Promise<string[]> {
    const hosts = new Set<string>()
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol.startsWith('http') && url.port !== String(site.port)) hosts.add(url.host)
    })
    await open(path)
    await new Promise(resolve => setTimeout(resolve, 1500))
    return [...hosts]
  }

  it.each(['/', '/confidentialitate'])('%s asks no other host and leaves no cookie', async (path) => {
    expect(await otherHosts(path)).toEqual([])
    expect(await context.cookies()).toEqual([])
  })

  it('/ loads less than 425 KB of JavaScript', async () => {
    // 334 KB, uncompressed, in December 2026; about 400 KB with the three
    // languages (vue-i18n, without its message compiler). Clerk's library
    // alone would add over 200 KB.
    await open('/')
    const bytes = await page.evaluate(() => performance.getEntriesByType('resource')
      .filter(entry => (entry as PerformanceResourceTiming).initiatorType === 'script' || entry.name.endsWith('.js'))
      .reduce((sum, entry) => sum + (entry as PerformanceResourceTiming).decodedBodySize, 0))
    expect(bytes).toBeGreaterThan(50_000)
    expect(bytes).toBeLessThan(425_000)
  })

  it('starts Clerk when the visitor goes to the account', async () => {
    expect(await otherHosts('/')).toEqual([])
    const asked = page.waitForRequest(request => request.url().startsWith(`https://${CLERK_HOST}/`))
    await page.evaluate(() => document.querySelector<HTMLElement>('header a[href="/account"]')?.click())
    await asked
    await page.waitForFunction(() => location.pathname === '/login' && location.search.includes('redirect=/account'), { timeout: 15_000 })
  })

  it('starts Clerk on the home page for a browser that was signed in', async () => {
    await open('/')
    await page.evaluate(() => { document.cookie = '__client_uat=1766260000; path=/' })
    expect(await otherHosts('/')).toEqual([CLERK_HOST])
  })

  describe.each([['dark', 1280], ['light', 1280], ['dark', 390], ['light', 390]] as const)('%s theme, %i pixels wide', (theme, width) => {
    it.each(['/', '/confidentialitate', '/login', '/nope'])('%s is accessible', async (path) => {
      await page.setViewport({ width, height: 900 })
      await open('/confidentialitate')
      await page.evaluate((value) => { localStorage.setItem('darkMode', value) }, theme)
      await open(path)
      expect(await accessibilityProblems(page)).toEqual([])
      // The browser's bar in the page's colour, the error page included.
      await page.waitForFunction(
        expected => document.querySelector('meta[name="theme-color"]')?.getAttribute('content') === expected,
        { timeout: 5_000 },
        theme === 'dark' ? '#020617' : '#f8fafc',
      )
    })
  })

  it('offers the browser\'s language in a hint, and forgets it once closed', async () => {
    const german = await browser.newPage()
    try {
      await german.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, 'languages', { get: () => ['de-AT', 'en'] })
      })
      await openPage(german, site, '/#skills')
      const hint = () => german.$eval('aside.language-hint', element => ({
        lang: element.getAttribute('lang'),
        text: [...element.querySelectorAll('p, a')].map(part => part.textContent!.trim()).join(' '),
        href: element.querySelector('a')?.getAttribute('href'),
      })).catch(() => null)
      await german.waitForSelector('aside.language-hint')
      expect(await hint()).toEqual({ lang: 'de-DE', text: 'Diese Seite gibt es auch auf Deutsch. Auf Deutsch lesen', href: '/de#skills' })

      // Closed, it stays closed, here and after a reload.
      await german.click('aside.language-hint button')
      await german.waitForFunction(() => !document.querySelector('aside.language-hint'))
      await openPage(german, site, '/')
      await new Promise(resolve => setTimeout(resolve, 300))
      expect(await hint()).toBeNull()

      // Never on a page already in that language.
      await german.evaluate(() => localStorage.clear())
      await openPage(german, site, '/de')
      await new Promise(resolve => setTimeout(resolve, 300))
      expect(await hint()).toBeNull()
    }
    finally {
      await german.close()
    }
  })

  it.each([768, 900])('keeps the footer\'s email address inside its column, %i pixels wide', async (width) => {
    await page.setViewport({ width, height: 800 })
    await open('/de/datenschutz')
    const [link, column] = await page.$eval('footer a[href^="mailto:"]', a => [a.getBoundingClientRect().right, a.closest('li')!.getBoundingClientRect().right])
    expect(link).toBeLessThanOrEqual(column! + 1)
  })

  it.each([320, 1024, 1280, 1440])('keeps every skill\'s name and stars inside its card, in German, %i pixels wide', async (width) => {
    await page.setViewport({ width, height: 800 })
    await open('/de')
    // The stars pop in one by one, a little larger before they settle.
    await page.waitForFunction(() => document.getAnimations().every(animation => animation.playState !== 'running' || animation.effect?.getComputedTiming().endTime === Infinity))
    const outside = await page.$$eval('#skills .skill-card', cards => cards.flatMap((card) => {
      const box = card.getBoundingClientRect()
      return [...card.querySelectorAll('li')].filter((item) => {
        const stars = item.querySelector('[role="img"]')!.getBoundingClientRect()
        // The text itself, not its box: a word too long for the box spills out of it.
        const range = document.createRange()
        range.selectNodeContents(item.querySelector('.skill-name')!)
        const name = range.getBoundingClientRect()
        const overlap = name.right > stars.left && name.left < stars.right && name.bottom > stars.top && name.top < stars.bottom
        return stars.left < box.left || stars.right > box.right - 1 || name.right > box.right || overlap
      }).map(item => item.textContent!.trim())
    }))
    expect(outside).toEqual([])
  })

  it.each([
    ['/', ['Frontend', 'Backend', 'DevOps și instrumente', 'Abilități interpersonale']],
    ['/en', ['Frontend', 'Backend', 'DevOps & Tools', 'Soft Skills']],
    ['/de', ['Frontend', 'Backend', 'DevOps & Werkzeuge', 'Soziale Kompetenzen']],
  ])('names the skill categories in the language of %s', async (path, titles) => {
    await open(path)
    expect(await page.$$eval('#skills .skill-card h3', headings => headings.map(h3 => h3.textContent!.trim()))).toEqual(titles)
    expect(await page.$$eval('#skills .skill-card ul', lists => lists.map(ul => ul.getAttribute('aria-label')))).toEqual(titles)
  })

  it.each([
    ['/', ['Conducerea echipei', 'Comunicare', 'Rezolvarea problemelor', 'Mentorat', 'Planificare', 'Adaptabilitate', 'Colaborare', 'Atenție la detalii']],
    ['/en', ['Team Leadership', 'Communication', 'Problem Solving', 'Mentoring', 'Planning', 'Adaptability', 'Collaboration', 'Attention to detail']],
    ['/de', ['Teamführung', 'Kommunikation', 'Problemlösung', 'Mentoring', 'Planung', 'Anpassungsfähigkeit', 'Zusammenarbeit', 'Sorgfalt im Detail']],
  ])('names the soft skills in the language of %s', async (path, names) => {
    await open(path)
    expect(await page.$$eval('#skills .skill-card:last-child .skill-name', spans => spans.map(span => span.textContent!.trim()))).toEqual(names)
  })

  it('keeps the long German title of the privacy policy inside a 320 pixel window', async () => {
    await page.setViewport({ width: 320, height: 640 })
    await open('/de/datenschutz')
    const [text, box] = await page.$eval('h1', (h1) => {
      const range = document.createRange()
      range.selectNodeContents(h1)
      return [range.getBoundingClientRect().right, h1.getBoundingClientRect().right] as const
    })
    expect(text).toBeLessThanOrEqual(box + 1)
  })

  it.each([[390, 844], [768, 1024]])('shows the start of the next section under the hero, %i×%i', async (width, height) => {
    await page.setViewport({ width, height })
    await open('/')
    const top = await page.$eval('#about h2', h2 => h2.getBoundingClientRect().top)
    expect(top).toBeLessThan(height - 40)
    // The next section shows, so the scroll cue would only crowd the hero's links.
    expect(await page.$eval('.scroll-cue', a => getComputedStyle(a).display)).toBe('none')
  })

  it.each([768, 1024, 1280, 1440])('writes the name in the hero on one line, %i pixels wide', async (width) => {
    await page.setViewport({ width, height: 900 })
    await open('/')
    // The lines of the name's own text.
    const lines = await page.$eval('h1', (heading) => {
      const range = document.createRange()
      range.selectNodeContents(heading.querySelector('span')!.firstChild!)
      return new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top))).size
    })
    expect(lines).toBe(1)
  })

  it('gives the hero the whole window on a computer', async () => {
    await page.setViewport({ width: 1280, height: 900 })
    await open('/')
    const height = await page.$eval('h1', h1 => h1.closest('section')!.getBoundingClientRect().height)
    expect(height).toBeGreaterThanOrEqual(900 - 1)
    expect(await page.$eval('.scroll-cue', a => getComputedStyle(a).display)).not.toBe('none')
  })

  it('switches the language of the open page from the header', async () => {
    await open('/confidentialitate')
    // The name says the language in full and holds the code on screen (WCAG 2.5.3).
    const links = () => page.$$eval('header .language-switch a', anchors => anchors.map(a => [a.textContent!.trim(), a.getAttribute('href'), a.getAttribute('aria-current')]))
    expect(await links()).toEqual([
      ['RO, Română', '/confidentialitate', 'true'], ['EN, English', '/en/privacy', null], ['DE, Deutsch', '/de/datenschutz', null],
    ])
    await page.click('header .language-switch a[lang="de"]')
    await page.waitForFunction(() => location.pathname === '/de/datenschutz' && document.documentElement.lang === 'de-DE')
    expect(await page.$eval('header nav a.nav-link', a => a.textContent!.trim())).toBe('Start')
    expect(await page.$eval('.skip-link', a => a.textContent!.trim())).toBe('Zum Inhalt springen')
    // On the home page, the section being read comes along, once.
    await open('/#skills')
    expect(await page.$eval('header .language-switch a[lang="en"]', a => a.getAttribute('href'))).toBe('/en#skills')
  })

  it('shows a header button\'s tooltip to the keyboard too', async () => {
    await page.setViewport({ width: 1024, height: 768 })
    await open('/confidentialitate')
    // The text is the button's name (Firefox reports the content as attr(aria-label)).
    expect(await page.$eval('header .theme-toggle-btn', button => [button.getAttribute('aria-label'), getComputedStyle(button, '::after').content]))
      .toEqual(['Schimbă tema', expect.stringMatching(/^("Schimbă tema"|attr\(aria-label\))$/)])
    const tooltip = () => page.$eval('header .theme-toggle-btn', button => getComputedStyle(button, '::after').visibility)
    expect(await tooltip()).toBe('hidden')
    for (let stop = 0; stop < 20 && !(await page.evaluate(() => document.activeElement?.classList.contains('theme-toggle-btn'))); stop++)
      await page.keyboard.press('Tab')
    // It fades in, in 0.2 s.
    await page.waitForFunction(() => getComputedStyle(document.activeElement!, '::after').opacity === '1')
    expect(await tooltip()).toBe('visible')
    // The last button is by the window's edge, its tooltip still inside.
    const right = await page.$eval('header .theme-toggle-btn', (button) => {
      const after = getComputedStyle(button, '::after')
      const size = (...names: string[]) => names.reduce((sum, name) => sum + Number.parseFloat(after.getPropertyValue(name)), 0)
      const shift = after.transform === 'none' ? 0 : new DOMMatrix(after.transform).m41
      return button.getBoundingClientRect().left + shift
        + size('left', 'width', 'padding-left', 'padding-right', 'border-left-width', 'border-right-width')
    })
    expect(right).toBeLessThanOrEqual(1024)
  })

  it('keeps every control of the header inside a 320 pixel window', async () => {
    // The narrowest phones, and a phone zoomed in (WCAG 1.4.10).
    await page.setViewport({ width: 320, height: 640 })
    await open('/confidentialitate')
    const outside = await page.evaluate(() => [...document.querySelectorAll('header a, header button')]
      .filter(element => getComputedStyle(element).display !== 'none')
      .map(element => element.getBoundingClientRect())
      .filter(box => box.width && (box.left < 0 || box.right > innerWidth)).length)
    expect(outside).toBe(0)
  })

  it('has an accessible menu on a phone', async () => {
    await page.setViewport({ width: 390, height: 844 })
    await open('/')
    await page.evaluate(() => document.querySelector<HTMLElement>('header .mobile-menu-button')?.click())
    await page.waitForFunction(() => {
      const menu = document.querySelector('.mobile-menu')
      return menu && getComputedStyle(menu).opacity === '1'
    })
    expect(await accessibilityProblems(page)).toEqual([])
  })

  it('keeps the focus when Escape closes the phone menu', async () => {
    await page.setViewport({ width: 390, height: 844 })
    await open('/')
    await page.focus('header .mobile-menu-button')
    await page.keyboard.press('Enter')
    await page.waitForSelector('.mobile-menu')
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.closest('.mobile-menu') !== null)).toBe(true)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('.mobile-menu'))
    expect(await page.evaluate(() => document.activeElement?.classList.contains('mobile-menu-button'))).toBe(true)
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
    await page.evaluate(() => document.querySelector<HTMLElement>('footer a[href="/#skills"]')?.click())
    await page.waitForFunction(() => location.pathname === '/' && Math.abs(document.getElementById('skills')?.getBoundingClientRect().top ?? 1e4) < 200)
  })

  it('marks the section being read in the menu, and nothing above the first', async () => {
    await open('/')
    const current = () => page.evaluate(() => document.querySelector('header nav a[aria-current="location"]')?.getAttribute('href') ?? null)
    expect(await current()).toBeNull()
    await page.evaluate(() => document.getElementById('skills')?.scrollIntoView({ block: 'start' }))
    await page.waitForFunction(() => document.querySelector('header nav a[aria-current="location"]')?.getAttribute('href') === '/#skills')
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForFunction(() => !document.querySelector('header nav a[aria-current="location"]'))
  })

  it.each([['dark', 1280], ['light', 1280], ['dark', 390], ['light', 390]] as const)('shows the section being read in another colour, %s theme, %i pixels wide', async (theme, width) => {
    await page.setViewport({ width, height: 844 })
    await page.evaluateOnNewDocument((value) => { localStorage.setItem('darkMode', value) }, theme)
    await open('/')
    await page.evaluate(() => document.getElementById('skills')?.scrollIntoView({ block: 'start' }))
    await page.waitForFunction(() => document.querySelector('header a[aria-current="location"]'))
    if (width < 768) await page.click('header button[aria-expanded]')
    // The links fade to their colour.
    await new Promise(resolve => setTimeout(resolve, 600))
    const colors = await page.evaluate(() => {
      const shown = [...document.querySelectorAll('header nav a[href="/#about"], header nav a[href="/#skills"]')].filter(link => link.getClientRects().length)
      return shown.map(link => getComputedStyle(link).color)
    })
    expect(colors).toHaveLength(2)
    expect(colors[1]).not.toBe(colors[0])
  })

  it.each([1280, 390])('keeps a link under the pointer readable in the light theme, %i pixels wide', async (width) => {
    await page.setViewport({ width, height: 844 })
    await page.evaluateOnNewDocument(() => { localStorage.setItem('darkMode', 'light') })
    await open('/')
    if (width < 768) await page.click('header button[aria-expanded]')
    const link = width < 768 ? '.mobile-menu a[href="/#about"]' : 'header a.nav-link[href="/#about"]'
    await page.hover(link)
    // The link fades to its colour: the light theme's darker orange, 4.5 times the contrast of the white.
    await page.waitForFunction(selector => getComputedStyle(document.querySelector(selector)!).color === 'rgb(194, 65, 12)', { timeout: 5_000 }, link)
  })

  it.each(['dark', 'light'])('turns each header button orange under the pointer, %s theme', async (theme) => {
    await page.evaluateOnNewDocument((value) => { localStorage.setItem('darkMode', value) }, theme)
    await open('/')
    for (const button of ['header .account-button', 'header .theme-toggle-btn']) {
      await page.hover(button)
      await page.waitForFunction(selector => getComputedStyle(document.querySelector(selector)!).color === 'rgb(255, 93, 1)', { timeout: 5_000 }, button)
    }
  })

  it('colours the browser\'s bar like the page, in either theme', async () => {
    await open('/')
    const color = () => page.$eval('meta[name="theme-color"]', meta => meta.getAttribute('content'))
    expect(await color()).toBe('#020617')
    await page.click('header .theme-toggle-btn')
    await page.waitForFunction(() => document.querySelector('meta[name="theme-color"]')?.getAttribute('content') === '#f8fafc')
    // Still light on the next page, whose new title rewrites the head.
    await page.click('footer a[href="/confidentialitate"]')
    await page.waitForFunction(() => document.title.includes('Confidențialitate') || document.title.includes('confidențialitate'))
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(await color()).toBe('#f8fafc')
  })

  it('shows where the focus is in high contrast mode', async ({ skip }) => {
    // Firefox, driven over WebDriver BiDi, cannot emulate forced colours.
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    // Windows' high contrast mode drops box-shadows: a focus ring drawn only
    // with one vanishes. Each stop of the Tab key must keep an outline.
    await page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }])
    await open('/')
    const hidden = new Set<string>()
    for (let stop = 0; stop < 45; stop++) {
      await page.keyboard.press('Tab')
      const missing = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement | null
        if (!element || element === document.body) return null
        const style = getComputedStyle(element)
        return style.outlineStyle === 'none' || style.outlineWidth === '0px' ? element.id || element.outerHTML.slice(0, 60) : null
      })
      if (missing) hidden.add(missing)
    }
    expect([...hidden]).toEqual([])
  })

  it('keeps the outline of a filled button in high contrast mode', async ({ skip }) => {
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    await page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }])
    await open('/')
    const borders = await page.evaluate(() => ['.btn-primary', '#about .contact-button', '#contact .submit-button']
      .map(selector => [selector, getComputedStyle(document.querySelector(selector)!).borderTopWidth]))
    expect(borders).toEqual([['.btn-primary', '1px'], ['#about .contact-button', '1px'], ['#contact .submit-button', '1px']])
  })

  it('tells a full star from an empty one by shape in high contrast mode', async ({ skip }) => {
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    await page.emulateMediaFeatures([{ name: 'forced-colors', value: 'active' }])
    await open('/')
    const fills = await page.evaluate(() => ['.filled-star svg', '.empty-star svg']
      .map(selector => getComputedStyle(document.querySelector(selector)!).fill))
    expect(fills[0]).not.toBe('none')
    expect(fills[1]).toBe('none')
  })

  it('firms up the secondary text for a visitor who asks for more contrast', async ({ skip }) => {
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    const muted = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--site-muted').trim())
    const theme = (dark: boolean) => page.evaluate(on => document.documentElement.classList.toggle('dark', on), dark)
    await open('/')
    await theme(false)
    expect(await muted()).toBe('#475569')
    await page.emulateMediaFeatures([{ name: 'prefers-contrast', value: 'more' }])
    expect(await muted()).toBe('#334155')
    await theme(true)
    expect(await muted()).toBe('#e2e8f0')
  })

  it.each([
    ['/en', 'Please write your name.', 'The email address does not look valid; for example name@example.com.'],
    ['/de', 'Bitte geben Sie Ihren Namen ein.', 'Die E-Mail-Adresse scheint ungültig zu sein, zum Beispiel name@beispiel.de.'],
  ])('words the contact form in the page\'s language on %s', async (path, nameError, emailError) => {
    await open(path)
    await page.$eval('#contact form', form => (form as HTMLFormElement).requestSubmit())
    await page.waitForFunction(() => document.activeElement?.id === 'name')
    const error = (id: string) => page.$eval(`#${id}`, field => document.getElementById(field.getAttribute('aria-describedby') ?? '')?.textContent?.trim())
    expect(await error('name')).toBe(nameError)
    await page.type('#email', 'ana@')
    expect(await error('email')).toBe(emailError)
  })

  it('points at each missing field of the contact form, then prepares the message', async () => {
    await open('/')
    await page.$eval('#contact form', form => (form as HTMLFormElement).requestSubmit())
    await page.waitForFunction(() => document.activeElement?.id === 'name')
    const fields = () => page.evaluate(() => ['name', 'email', 'message'].map((id) => {
      const field = document.getElementById(id)!
      const error = document.getElementById(field.getAttribute('aria-describedby') ?? '')
      return [id, field.getAttribute('aria-invalid'), error?.textContent?.trim() ?? null]
    }))
    expect((await fields()).map(([id, invalid, error]) => [id, invalid, !!error])).toEqual([
      ['name', 'true', true], ['email', 'true', true], ['message', 'true', true],
    ])
    await page.type('#name', 'Ana')
    await page.type('#email', 'ana@')
    await page.waitForFunction(() => !document.getElementById('name')?.hasAttribute('aria-invalid'))
    expect((await fields())[1]?.[2]).toMatch(/nu pare validă/)
    await page.type('#email', 'example.com')
    await page.type('#message', 'Salut!')
    await page.$eval('#contact form', form => (form as HTMLFormElement).requestSubmit())
    await page.waitForFunction(() => document.querySelector('#contact [role="status"]')?.textContent?.includes('nu a fost trimis încă'))
    expect(await page.$$('#contact [aria-invalid]')).toHaveLength(0)
  })

  it('prints the whole page in the light colours, without the header and the form', async ({ skip }) => {
    // Firefox, driven over WebDriver BiDi, cannot switch a page to print media.
    if ((await browser.version()).toLowerCase().includes('firefox')) skip()
    await page.evaluateOnNewDocument(() => localStorage.setItem('darkMode', 'dark'))
    await open('/')
    await page.emulateMediaType('print')
    const printed = await page.evaluate(() => {
      const shown = (element: Element | null) => !!element && getComputedStyle(element).display !== 'none'
      return {
        // Sections the reveal-on-scroll had not reached yet.
        hidden: [...document.querySelectorAll('[data-reveal]')].filter(element => getComputedStyle(element).opacity !== '1').length,
        background: getComputedStyle(document.body).backgroundColor,
        header: shown(document.querySelector('header')),
        form: shown(document.querySelector('#contact form')?.closest('.print-hidden') ?? null),
        profiles: [...document.querySelectorAll('#contact .print-only')].map(shown),
        // The text colour the page starts from, which unstyled text inherits.
        body: getComputedStyle(document.body).color,
        // Titles that a page break may leave alone at the bottom of a page.
        loose: [...document.querySelectorAll('main h2, main h3, .section-heading')].filter(element => getComputedStyle(element).breakAfter !== 'avoid').length,
      }
    })
    expect(printed).toEqual({
      hidden: 0,
      background: 'rgb(255, 255, 255)',
      body: 'oklch(0.129 0.042 264.695)',
      header: false,
      form: false,
      profiles: [true, true, true],
      loose: 0,
    })
  })

  it.each(['/', '/confidentialitate'])('gives every link and button of %s room for a finger on a phone', async (path) => {
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true })
    await open(path)
    // WCAG 2.5.8: at least 24 by 24 pixels; a link inside a sentence is exempt.
    const small = await page.evaluate(() => [...document.querySelectorAll('a, button, input, textarea')].filter((element) => {
      const box = element.getBoundingClientRect()
      if (!box.width || element.closest('[aria-hidden="true"]')) return false
      if (getComputedStyle(element).display === 'inline' && element.closest('p, li')) return false
      return box.width < 24 || box.height < 24
    }).map(element => `${element.textContent!.trim()} ${Math.round(element.getBoundingClientRect().height)}`))
    expect(small).toEqual([])
  })

  it.each([768, 1024, 1280])('keeps the email address in the footer on one line, %i pixels wide', async (width) => {
    await page.setViewport({ width, height: 900 })
    await open('/')
    const lines = await page.$eval('footer a[href^="mailto:"]', (link) => {
      // The text's own boxes: the link itself may be one block, whatever the lines in it.
      const range = document.createRange()
      range.selectNodeContents(link)
      const tops = new Set([...range.getClientRects()].filter(rect => rect.width > 0).map(rect => Math.round(rect.top)))
      return tops.size
    })
    expect(lines).toBe(1)
  })

  it('keeps the email address inside the contact card on a narrow phone', async () => {
    await page.setViewport({ width: 320, height: 640 })
    await open('/')
    const box = await page.evaluate(() => {
      const card = document.querySelector('#contact .contact-info-card')!.getBoundingClientRect()
      const link = document.querySelector('#contact a[href^="mailto:"]')!
      return { card: Math.round(card.right), link: Math.round(link.getBoundingClientRect().right), text: link.textContent }
    })
    expect(box.link).toBeLessThanOrEqual(box.card)
    // The break is for the eye alone: the address reads and copies whole.
    expect(box.text).toMatch(/^[^\s@]+@[^\s@]+$/)
  })

  it('lines the skill cards up in a row to swipe on a phone, and in a grid on a computer', async () => {
    const row = () => page.$eval('#skills .skills-grid', element => ({
      sideways: element.scrollWidth > element.clientWidth + 1,
      tabindex: element.getAttribute('tabindex'),
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }))
    await page.setViewport({ width: 390, height: 844 })
    await open('/')
    await page.waitForFunction(() => document.querySelector('#skills .skills-grid')?.getAttribute('tabindex') === '0')
    expect(await row()).toEqual({ sideways: true, tabindex: '0', page: 0 })
    await page.setViewport({ width: 1280, height: 900 })
    await page.waitForFunction(() => !document.querySelector('#skills .skills-grid')?.hasAttribute('tabindex'))
    expect(await row()).toEqual({ sideways: false, tabindex: null, page: 0 })
  })

  it('links the profiles of the owner from the hero', async () => {
    await open('/')
    const links = await page.evaluate(() => [...document.querySelectorAll('section .social-links a')].slice(0, 3).map(a => a.getAttribute('href')))
    expect(links).toEqual(['https://github.com/ionutnechita', 'https://linkedin.com/in/ionut-nechita-12b77b76', 'https://x.com/sander440'])
  })

  it('shows no sample entry and no link to an empty section', async () => {
    await open('/')
    const found = await page.evaluate(() => ({
      text: ['TechCorp', 'Enterprise Resource Platform'].filter(name => document.body.textContent?.includes(name)),
      links: [...document.querySelectorAll('a[href$="#experience"], a[href$="#projects"]')].length,
      sections: ['experience', 'projects'].filter(id => document.getElementById(id)),
    }))
    expect(found).toEqual({ text: [], links: 0, sections: [] })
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

  it('reveals what a jump scrolled past in one go', async () => {
    await page.setViewport({ width: 1280, height: 900 })
    await open('/')
    const frames = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    // The skills' heading below the window, and seen to be so...
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await frames()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#skills [data-reveal]')!).opacity === '0')
    // ...then above it, without a frame in between.
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#skills [data-reveal]')!).opacity === '1')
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
