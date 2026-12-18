/**
 * Platform closing (sunset) configuration.
 *
 * Desperse announced its shutdown on January 5, 2027. From that date the
 * platform is read-only for one year (users can still log in, browse, export
 * their wallet, send funds out, and download files they own) and it is turned
 * off on January 5, 2028.
 *
 * Activation: automatic at `PLATFORM_CLOSING.activatesAt` (2027-01-05 00:00 UTC),
 * so no deploy or env change is needed on the day. The server-only
 * `PLATFORM_CLOSING` env var overrides it: "true"/"1" forces it on now,
 * "false"/"0" forces it off. Unset = follow the date.
 * - REST (iOS/Android): GET /api/v1/config → `data.closing`
 * - Web: `getPlatformClosingStatus` server fn, read once in the root loader
 *
 * NOTE: `isPlatformClosing()` reads a non-VITE env var, so it only returns a
 * meaningful value on the server. Client code must use the status exposed by
 * the root route loader (see `usePlatformClosing`), never call this directly.
 */

import { getEnvVar } from "@/config/env"

export const PLATFORM_CLOSING = {
	title: "Desperse is closing",
	message:
		"Desperse is now read-only and will shut down on January 5, 2028. Export your wallet or move your assets before then.",
	readOnlySince: "2027-01-05",
	/** Moment closing mode switches on when PLATFORM_CLOSING is unset. */
	activatesAt: "2027-01-05T00:00:00Z",
	exportUntil: "2028-01-05",
	readOnlySinceLabel: "January 5, 2027",
	exportUntilLabel: "January 5, 2028",
	infoUrl: "https://desperse.com/closing",
	exportUrl: "https://desperse.com/export-wallet",
	infoPath: "/closing",
	exportPath: "/export-wallet",
	/** Error code returned by frozen write endpoints / server functions */
	errorCode: "platform_closing",
} as const

/** Parse a truthy env flag value ("true"/"1"). */
export function parseClosingFlag(raw: string | undefined | null): boolean {
	if (!raw) return false
	const value = raw.trim().toLowerCase()
	return value === "true" || value === "1"
}

/** Parse an explicit "off" env flag value ("false"/"0"). */
export function parseClosingOffFlag(raw: string | undefined | null): boolean {
	if (!raw) return false
	const value = raw.trim().toLowerCase()
	return value === "false" || value === "0"
}

/**
 * Server-only: whether the platform is in closing (read-only) mode.
 * Read at call time, so it switches on by itself at `activatesAt`.
 * PLATFORM_CLOSING="true"/"1" forces on; "false"/"0" forces off.
 */
export function isPlatformClosing(now: number = Date.now()): boolean {
	const raw = getEnvVar("PLATFORM_CLOSING", "")
	if (parseClosingFlag(raw)) return true
	if (parseClosingOffFlag(raw)) return false
	return now >= Date.parse(PLATFORM_CLOSING.activatesAt)
}

/** Closing status object as exposed to the web client. */
export interface PlatformClosingStatus {
	active: boolean
	title: string
	message: string
	readOnlySince: string
	exportUntil: string
	infoUrl: string
	exportUrl: string
}

export function getPlatformClosingStatusData(): PlatformClosingStatus {
	return {
		active: isPlatformClosing(),
		title: PLATFORM_CLOSING.title,
		message: PLATFORM_CLOSING.message,
		readOnlySince: PLATFORM_CLOSING.readOnlySince,
		exportUntil: PLATFORM_CLOSING.exportUntil,
		infoUrl: PLATFORM_CLOSING.infoUrl,
		exportUrl: PLATFORM_CLOSING.exportUrl,
	}
}

/** Closing object for GET /api/v1/config (snake_case — mobile contract). */
export function getPlatformClosingConfigPayload() {
	return {
		active: isPlatformClosing(),
		title: PLATFORM_CLOSING.title,
		message: PLATFORM_CLOSING.message,
		read_only_since: PLATFORM_CLOSING.readOnlySince,
		export_until: PLATFORM_CLOSING.exportUntil,
		info_url: PLATFORM_CLOSING.infoUrl,
		export_url: PLATFORM_CLOSING.exportUrl,
	}
}
