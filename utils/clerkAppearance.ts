// Clerk's own forms (sign-in, sign-up, the organization switcher) in the
// colours of the public pages, for either theme. The values mirror the
// --site-* tokens in assets/css/tailwind.css: Clerk draws inside a shadow
// root of its own and takes plain colours, not CSS variables.

const SHARED = {
  fontFamily: 'inherit',
  borderRadius: '0.5rem',
} as const

const LIGHT = {
  ...SHARED,
  // The darker orange: the lighter one is too faint for text on white.
  colorPrimary: '#c2410c',
  colorPrimaryForeground: '#ffffff',
  colorBackground: '#ffffff',
  colorForeground: '#0f172a',
  colorMutedForeground: '#475569',
  colorMuted: '#f1f5f9',
  colorInput: '#ffffff',
  colorInputForeground: '#0f172a',
  colorNeutral: '#0f172a',
  colorDanger: '#b91c1c',
} as const

const DARK = {
  ...SHARED,
  colorPrimary: '#fb923c',
  colorPrimaryForeground: '#0f172a',
  colorBackground: '#0f172a',
  colorForeground: '#f8fafc',
  colorMutedForeground: '#94a3b8',
  colorMuted: '#1e293b',
  colorInput: '#1e293b',
  colorInputForeground: '#e2e8f0',
  colorNeutral: '#e2e8f0',
  colorDanger: '#f87171',
} as const

export function clerkAppearance(dark: boolean) {
  return {
    variables: dark ? DARK : LIGHT,
    elements: {
      // As wide as the page's own column, so that phones do not cut its edge.
      rootBox: 'w-full!',
      cardBox: 'w-full! max-w-full! shadow-lg!',
    },
  }
}
