import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  setHeaders: vi.fn(),
  setResponseStatus: vi.fn(),
  pathname: '/api/v1/posts',
}))

vi.mock('h3', () => ({
  defineEventHandler: (handler: unknown) => handler,
  getRequestURL: vi.fn(() => new URL(`https://desperse.com${mocks.pathname}`)),
  setHeaders: mocks.setHeaders,
  setResponseStatus: mocks.setResponseStatus,
}))

import handler from '../middleware/platform-closing'

const run = (method: string, pathname: string) => {
  mocks.pathname = pathname
  return (handler as unknown as (event: { method: string }) => unknown)({ method })
}

describe('platform closing middleware', () => {
  beforeEach(() => {
    mocks.setHeaders.mockReset()
    mocks.setResponseStatus.mockReset()
    process.env.PLATFORM_CLOSING = 'false'
  })

  it('does nothing when closing is off', () => {
    expect(run('POST', '/api/v1/posts')).toBeUndefined()
    expect(mocks.setResponseStatus).not.toHaveBeenCalled()
  })

  it('returns 403 platform_closing for blocked writes when active', () => {
    process.env.PLATFORM_CLOSING = 'true'
    const result = run('POST', '/api/v1/posts/abc/collect') as {
      success: boolean
      error: { code: string }
    }
    expect(mocks.setResponseStatus).toHaveBeenCalledWith(expect.anything(), 403)
    expect(result.success).toBe(false)
    expect(result.error.code).toBe('platform_closing')
  })

  it('lets allowed writes and reads through when active', () => {
    process.env.PLATFORM_CLOSING = 'true'
    expect(run('POST', '/api/v1/wallet/send/prepare')).toBeUndefined()
    expect(run('DELETE', '/api/v1/posts/abc')).toBeUndefined()
    expect(run('GET', '/api/v1/posts')).toBeUndefined()
    expect(mocks.setResponseStatus).not.toHaveBeenCalled()
  })
})
