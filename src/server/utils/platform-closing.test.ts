import { afterEach, describe, expect, it } from "vitest"

import { getPlatformClosingConfigPayload, isPlatformClosing, parseClosingFlag } from "@/config/closing"
import {
	CLOSED_API_ROUTES,
	getClosedApiRoute,
	getPlatformClosingApiError,
	getPlatformClosingError,
} from "./platform-closing"

describe("getClosedApiRoute", () => {
	const blocked: Array<[string, string]> = [
		["POST", "/api/v1/posts"],
		["POST", "/api/v1/posts/"],
		["PATCH", "/api/v1/posts/abc-123"],
		["POST", "/api/v1/posts/abc-123/collect"],
		["POST", "/api/v1/posts/abc-123/comments"],
		["POST", "/api/v1/posts/abc-123/like"],
		["POST", "/api/v1/users/user-1/follow"],
		["POST", "/api/v1/editions/buy"],
		["POST", "/api/v1/editions/signature"],
		["POST", "/api/v1/tips/prepare"],
		["POST", "/api/v1/messages/threads"],
		["POST", "/api/v1/messages/threads/t-1/messages"],
		["POST", "/api/v1/media/upload"],
		["POST", "/api/v1/media/upload-token"],
		["POST", "/api/v1/pfp/mint"],
		["POST", "/api/v1/pfp/confirm"],
		["POST", "/api/v1/referrals/manual"],
		["POST", "/api/v1/arweave/share-credits/prepare"],
		["POST", "/api/v1/arweave/share-credits/submit"],
		["POST", "/api/v1/arweave/topup/prepare"],
		["PATCH", "/api/v1/creator-settings"],
		["PATCH", "/api/v1/users/me"],
		["POST", "/api/v1/users/me/avatar"],
		["POST", "/api/v1/users/me/header"],
		// Normalization: case, duplicate slashes, lowercase method, encoded chars
		["post", "/API/V1/Posts"],
		["POST", "//api/v1//posts/abc/like"],
		["POST", "/api/v1/%70osts/abc/like"],
	]

	it.each(blocked)("blocks %s %s", (method, path) => {
		expect(getClosedApiRoute(method, path)).not.toBeNull()
	})

	const allowed: Array<[string, string]> = [
		// Reads are never blocked
		["GET", "/api/v1/posts"],
		["GET", "/api/v1/posts/abc"],
		["HEAD", "/api/v1/posts"],
		["OPTIONS", "/api/v1/posts"],
		// Deletes / undo actions
		["DELETE", "/api/v1/posts/abc"],
		["DELETE", "/api/v1/posts/abc/like"],
		["DELETE", "/api/v1/posts/abc/comments/c-1"],
		["DELETE", "/api/v1/users/u-1/follow"],
		["DELETE", "/api/v1/users/me"],
		["DELETE", "/api/v1/messages/m-1"],
		["DELETE", "/api/v1/notifications"],
		["DELETE", "/api/v1/wallet/w-1"],
		// Leaving the platform: send funds out, RPC, downloads
		["POST", "/api/v1/wallet/send/prepare"],
		["POST", "/api/v1/rpc"],
		["POST", "/api/v1/downloads/nonce"],
		["POST", "/api/v1/downloads/verify"],
		["POST", "/api/v1/media/record-download"],
		// In-flight settlement
		["POST", "/api/v1/tips/confirm"],
		["POST", "/api/v1/arweave/revoke-credits/prepare"],
		["POST", "/api/v1/arweave/revoke-credits/submit"],
		// Auth + account management
		["POST", "/api/v1/auth/init"],
		["POST", "/api/v1/auth/siws-challenge"],
		["POST", "/api/v1/auth/siws-verify"],
		["POST", "/api/v1/ably/token"],
		["POST", "/api/v1/notifications/read"],
		["POST", "/api/v1/notifications/read-all"],
		["PATCH", "/api/v1/users/me/preferences"],
		["POST", "/api/v1/users/me/push-token"],
		["DELETE", "/api/v1/users/me/push-token"],
		["PUT", "/api/v1/messages/preferences"],
		["POST", "/api/v1/messages/threads/t-1/read"],
		["POST", "/api/v1/messages/threads/t-1/archive"],
		["POST", "/api/v1/messages/threads/t-1/block"],
		["POST", "/api/v1/users/u-1/block"],
		["POST", "/api/v1/reports"],
		["POST", "/api/v1/feedback"],
		["POST", "/api/v1/wallet/add"],
		["PUT", "/api/v1/wallet/label"],
		["PUT", "/api/v1/wallet/w-1/default"],
		// Prefix/suffix lookalikes must not match
		["POST", "/api/v1/posts/abc/like/extra"],
		["POST", "/api/v1/postsx"],
		["POST", "/api/v2/posts"],
		["POST", "/posts"],
		// Wrong method for a blocked path
		["PUT", "/api/v1/posts/abc"],
		["POST", "/api/v1/users/me"],
	]

	it.each(allowed)("allows %s %s", (method, path) => {
		expect(getClosedApiRoute(method, path)).toBeNull()
	})

	it("has unique blocklist entries", () => {
		const keys = CLOSED_API_ROUTES.map((r) => `${r.method} ${r.pattern}`)
		expect(new Set(keys).size).toBe(keys.length)
	})
})

describe("closing flag", () => {
	const original = process.env.PLATFORM_CLOSING
	afterEach(() => {
		if (original === undefined) delete process.env.PLATFORM_CLOSING
		else process.env.PLATFORM_CLOSING = original
	})

	it("parses truthy values", () => {
		expect(parseClosingFlag("true")).toBe(true)
		expect(parseClosingFlag(" TRUE ")).toBe(true)
		expect(parseClosingFlag("1")).toBe(true)
		expect(parseClosingFlag("false")).toBe(false)
		expect(parseClosingFlag("0")).toBe(false)
		expect(parseClosingFlag("")).toBe(false)
		expect(parseClosingFlag(undefined)).toBe(false)
	})

	it("switches on by date when the env var is unset", () => {
		delete process.env.PLATFORM_CLOSING
		expect(isPlatformClosing(Date.parse("2027-01-04T23:59:59Z"))).toBe(false)
		expect(isPlatformClosing(Date.parse("2027-01-05T00:00:00Z"))).toBe(true)
		expect(isPlatformClosing(Date.parse("2027-06-01T00:00:00Z"))).toBe(true)
	})

	it("env var forces on or off regardless of date", () => {
		process.env.PLATFORM_CLOSING = "false"
		expect(isPlatformClosing(Date.parse("2027-06-01T00:00:00Z"))).toBe(false)
		process.env.PLATFORM_CLOSING = "0"
		expect(isPlatformClosing(Date.parse("2027-06-01T00:00:00Z"))).toBe(false)
		process.env.PLATFORM_CLOSING = "true"
		expect(isPlatformClosing(Date.parse("2026-12-18T00:00:00Z"))).toBe(true)
	})

	it("reads env at call time", () => {
		process.env.PLATFORM_CLOSING = "false"
		expect(isPlatformClosing()).toBe(false)
		expect(getPlatformClosingError("test")).toBeNull()

		process.env.PLATFORM_CLOSING = "true"
		expect(isPlatformClosing()).toBe(true)
		expect(getPlatformClosingError("test")).toMatchObject({
			success: false,
			code: "platform_closing",
		})
	})

	it("builds the mobile config payload with snake_case keys", () => {
		process.env.PLATFORM_CLOSING = "1"
		expect(getPlatformClosingConfigPayload()).toEqual({
			active: true,
			title: "Desperse is closing",
			message: expect.stringContaining("January 5, 2028"),
			read_only_since: "2027-01-05",
			export_until: "2028-01-05",
			info_url: "https://desperse.com/closing",
			export_url: "https://desperse.com/export-wallet",
		})
	})

	it("builds the REST error envelope", () => {
		expect(getPlatformClosingApiError("req_1")).toEqual({
			success: false,
			error: { code: "platform_closing", message: expect.any(String) },
			requestId: "req_1",
		})
	})
})
