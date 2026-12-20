import { defineEventHandler, setResponseHeader } from 'h3'
import { profile } from '#shared/content'
import { securityTxt } from '../../utils/securityTxt'

export default defineEventHandler((event) => {
  setResponseHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setResponseHeader(event, 'cache-control', 'public, max-age=86400')
  return securityTxt('https://ionutnechita.ro', profile.email, useRuntimeConfig(event).build.builtAt)
})
