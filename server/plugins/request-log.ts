import { logLine, loggablePath, requestLogLevel } from '../utils/log'
import { ensureRequestId } from '../utils/requestId'

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('request', (event) => {
    // Nitro's calls to itself (such as rendering the error page) use a mock
    // request. Their headers are copied to the real answer, so leave them alone.
    if ('__unenv__' in event.node.req) return

    const requestId = ensureRequestId(event)
    const { method, path } = event
    const { res } = event.node
    const start = performance.now()
    res.once('close', () => {
      const ms = Math.round(performance.now() - start)
      const level = requestLogLevel(path, res.statusCode, ms)
      if (!level) return
      logLine(level, {
        requestId,
        method,
        path: loggablePath(path),
        status: res.statusCode,
        ms,
        ...(res.writableFinished ? {} : { aborted: true }),
      })
    })
  })
})
