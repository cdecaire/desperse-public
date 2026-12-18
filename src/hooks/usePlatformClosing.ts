/**
 * Platform closing status for client components.
 *
 * Status comes from the root route loader (server-only PLATFORM_CLOSING env,
 * see src/config/closing.ts) — never from a VITE_ var, so web and the REST
 * config endpoint share one source of truth.
 */

import { useRouterState } from "@tanstack/react-router"
import type { PlatformClosingStatus } from "@/config/closing"

export function usePlatformClosing(): PlatformClosingStatus | null {
	return useRouterState({
		select: (state) => {
			const root = state.matches.find((match) => match.routeId === "__root__")
			const data = root?.loaderData as { closing?: PlatformClosingStatus } | undefined
			return data?.closing ?? null
		},
	})
}

/** Convenience: true when the platform is in closing (read-only) mode. */
export function useIsPlatformClosing(): boolean {
	return usePlatformClosing()?.active ?? false
}
