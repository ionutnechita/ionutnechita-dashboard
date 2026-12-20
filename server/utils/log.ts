export type LogLevel = 'info' | 'warn' | 'error'

/** Writes one JSON line to stdout, where journald collects it. */
export function logLine(level: LogLevel, fields: Record<string, unknown>): void {
  process.stdout.write(`${JSON.stringify({ ts: new Date().toISOString(), level, ...fields })}\n`)
}

/** The path without its query string, which can carry Clerk handshake values. */
export function loggablePath(path: string): string {
  return (path.split('?', 1)[0] ?? '').slice(0, 300)
}

const SLOW_MS = 1000

export function isApiPath(path: string): boolean {
  const pathname = path.split('?', 1)[0] ?? ''
  return pathname === '/api' || pathname.startsWith('/api/')
}

/** The level to log a finished request at, or null when it is not worth a line. */
export function requestLogLevel(path: string, status: number, ms: number): LogLevel | null {
  if (status >= 500) return 'error'
  if (ms > SLOW_MS) return 'warn'
  return isApiPath(path) ? 'info' : null
}
