import { defineEventHandler, getRequestURL, setHeaders, setResponseStatus } from 'h3'

import { isPlatformClosing } from '@/config/closing'
import {
  getClosedApiRoute,
  getPlatformClosingApiError,
} from '@/server/utils/platform-closing'

/**
 * Platform closing (read-only mode) freeze for the REST API.
 *
 * When PLATFORM_CLOSING is active, write requests to an explicit blocklist of
 * /api/v1 endpoints (content creation and money-in flows) are rejected with
 * HTTP 403 and error code `platform_closing`. Everything else passes through,
 * including wallet export/send, downloads, deletes, unlike/unfollow and
 * notification/preferences endpoints. See src/server/utils/platform-closing.ts.
 */
export default defineEventHandler((event) => {
  const method = event.method || 'GET'
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return

  const { pathname } = getRequestURL(event)
  if (!pathname.toLowerCase().startsWith('/api/v1/')) return
  if (!isPlatformClosing()) return

  const route = getClosedApiRoute(method, pathname)
  if (!route) return

  const requestId = `req_${crypto.randomUUID().slice(0, 12)}`
  console.warn('[platformClosing] Blocked', method, route.pattern)

  setHeaders(event, {
    'X-Request-Id': requestId,
    'X-Api-Version': '1',
    'Cache-Control': 'no-store',
  })
  setResponseStatus(event, 403)
  return getPlatformClosingApiError(requestId)
})
