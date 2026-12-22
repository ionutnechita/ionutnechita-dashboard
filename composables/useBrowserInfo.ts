import { ref, onMounted } from 'vue'

// Empty when not recognised: the page says "unknown" in its language.
const UNKNOWN = ''

// Order matters: Chromium browsers also say "Chrome" and nearly all say "Safari".
const BROWSERS: readonly (readonly [name: string, pattern: RegExp])[] = [
  ['Edge', /\b(?:Edg|EdgA|EdgiOS)\/([\d.]+)/],
  ['Opera', /\b(?:OPR|OPiOS)\/([\d.]+)/],
  ['Samsung Internet', /\bSamsungBrowser\/([\d.]+)/],
  ['Firefox', /\b(?:Firefox|FxiOS)\/([\d.]+)/],
  ['Chrome', /\b(?:Chrome|CriOS)\/([\d.]+)/],
  ['Safari', /\bVersion\/([\d.]+).*\bSafari\//],
]

export function detectBrowser(userAgent: string): { name: string, version: string } {
  for (const [name, pattern] of BROWSERS) {
    const version = pattern.exec(userAgent)?.[1]
    if (version) return { name, version }
  }
  return { name: UNKNOWN, version: '' }
}

export function detectPlatform(userAgent: string, maxTouchPoints = 0): string {
  if (/Android/.test(userAgent)) return 'Android'
  if (/iPhone|iPod/.test(userAgent)) return 'iOS'
  // iPadOS presents itself as a Mac, but no Mac has a touch screen.
  if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'iPadOS'
  if (/Windows/.test(userAgent)) return 'Windows'
  if (/Macintosh/.test(userAgent)) return 'macOS'
  if (/CrOS/.test(userAgent)) return 'ChromeOS'
  if (/Linux/.test(userAgent)) return 'Linux'
  return UNKNOWN
}

export function useBrowserInfo() {
  const name = ref('')
  const version = ref('')
  const platform = ref('')

  onMounted(() => {
    const browser = detectBrowser(navigator.userAgent)
    name.value = browser.name
    version.value = browser.version
    platform.value = detectPlatform(navigator.userAgent, navigator.maxTouchPoints)
  })

  return { name, version, platform }
}
