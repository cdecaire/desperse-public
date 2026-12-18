/**
 * Platform closing (read-only mode) guards.
 *
 * - `getClosedApiRoute()` — pure matcher used by the Nitro middleware
 *   (server/middleware/platform-closing.ts) to freeze REST write endpoints.
 * - `getPlatformClosingError()` — guard for web server functions. Returns the
 *   standard `{ success: false, error }` result when closing is active.
 *
 * Only content creation and money-in flows are frozen. Everything users need
 * to leave (login, wallet export, send out, downloads, deletes, unlike/unfollow,
 * notification/push/preferences, reports, feedback) stays open.
 */

import { isPlatformClosing, PLATFORM_CLOSING } from "@/config/closing"

type ClosedRoute = {
	method: "POST" | "PATCH" | "PUT"
	/** Path pattern under /api/v1. `:param` matches exactly one segment. */
	pattern: string
}

/**
 * Explicit blocklist of REST write endpoints frozen while closing.
 * Keep in sync with docs and the mobile contract (error code `platform_closing`).
 */
export const CLOSED_API_ROUTES: readonly ClosedRoute[] = [
	// Posts
	{ method: "POST", pattern: "/api/v1/posts" }, // create post
	{ method: "PATCH", pattern: "/api/v1/posts/:id" }, // edit post (DELETE stays open)
	{ method: "POST", pattern: "/api/v1/posts/:id/collect" },
	{ method: "POST", pattern: "/api/v1/posts/:id/comments" },
	{ method: "POST", pattern: "/api/v1/posts/:id/like" }, // DELETE (unlike) stays open
	// Social
	{ method: "POST", pattern: "/api/v1/users/:id/follow" }, // DELETE (unfollow) stays open
	// Editions (money in)
	{ method: "POST", pattern: "/api/v1/editions/buy" },
	{ method: "POST", pattern: "/api/v1/editions/signature" },
	// Tips (confirm stays open so in-flight tips can settle)
	{ method: "POST", pattern: "/api/v1/tips/prepare" },
	// Messaging
	{ method: "POST", pattern: "/api/v1/messages/threads" }, // create thread
	{ method: "POST", pattern: "/api/v1/messages/threads/:threadId/messages" }, // send message
	// Media uploads
	{ method: "POST", pattern: "/api/v1/media/upload" },
	{ method: "POST", pattern: "/api/v1/media/upload-token" },
	// PFP mint
	{ method: "POST", pattern: "/api/v1/pfp/mint" },
	{ method: "POST", pattern: "/api/v1/pfp/confirm" },
	// Referrals
	{ method: "POST", pattern: "/api/v1/referrals/manual" },
	// Arweave storage credits (revoke-credits stays open)
	{ method: "POST", pattern: "/api/v1/arweave/share-credits/prepare" },
	{ method: "POST", pattern: "/api/v1/arweave/share-credits/submit" },
	{ method: "POST", pattern: "/api/v1/arweave/topup/prepare" },
	// Profile / creator settings
	{ method: "PATCH", pattern: "/api/v1/creator-settings" },
	{ method: "PATCH", pattern: "/api/v1/users/me" }, // DELETE (account deletion) stays open
	{ method: "POST", pattern: "/api/v1/users/me/avatar" },
	{ method: "POST", pattern: "/api/v1/users/me/header" },
]

function splitPath(path: string): string[] {
	return path.split("/").filter((segment) => segment.length > 0)
}

const COMPILED_ROUTES = CLOSED_API_ROUTES.map((route) => ({
	...route,
	segments: splitPath(route.pattern.toLowerCase()),
}))

/** Normalize a request pathname: decode, lowercase, drop empty segments. */
export function normalizeApiPath(pathname: string): string[] {
	let decoded = pathname
	try {
		decoded = decodeURI(pathname)
	} catch {
		// Malformed escape — match on the raw path
	}
	return splitPath(decoded.toLowerCase())
}

/**
 * Returns the blocklist entry matching this request, or null if allowed.
 * GET/HEAD/OPTIONS are never blocked.
 */
export function getClosedApiRoute(
	method: string,
	pathname: string,
): ClosedRoute | null {
	const upperMethod = method.toUpperCase()
	if (upperMethod === "GET" || upperMethod === "HEAD" || upperMethod === "OPTIONS") {
		return null
	}

	const segments = normalizeApiPath(pathname)
	if (segments[0] !== "api" || segments[1] !== "v1") return null

	for (const route of COMPILED_ROUTES) {
		if (route.method !== upperMethod) continue
		if (route.segments.length !== segments.length) continue
		const matches = route.segments.every(
			(segment, i) => segment.startsWith(":") || segment === segments[i],
		)
		if (matches) {
			return { method: route.method, pattern: route.pattern }
		}
	}
	return null
}

/** REST error body for frozen endpoints (HTTP 403). */
export function getPlatformClosingApiError(requestId: string) {
	return {
		success: false as const,
		error: {
			code: PLATFORM_CLOSING.errorCode,
			message: PLATFORM_CLOSING.message,
		},
		requestId,
	}
}

/**
 * Guard for web write server functions.
 * Returns `{ success: false, error, code }` when closing is active, else null.
 *
 * Usage:
 *   const closed = getPlatformClosingError("createPost")
 *   if (closed) return closed
 */
export function getPlatformClosingError(functionName: string): {
	success: false
	error: string
	code: typeof PLATFORM_CLOSING.errorCode
} | null {
	if (!isPlatformClosing()) return null
	console.warn(`[${functionName}] Blocked: platform is closing (read-only mode)`)
	return {
		success: false,
		error: PLATFORM_CLOSING.message,
		code: PLATFORM_CLOSING.errorCode,
	}
}
