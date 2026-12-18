/**
 * Platform closing banner
 * Site-wide notice shown while Desperse is in read-only closing mode.
 * Status comes from the root loader (PLATFORM_CLOSING server env).
 */

import { Link } from "@tanstack/react-router"
import { Banner } from "@cdecaire/sable"
import { Icon } from "@/components/ui/icon"
import { PLATFORM_CLOSING } from "@/config/closing"
import { usePlatformClosing } from "@/hooks/usePlatformClosing"

export function PlatformClosingBanner() {
	const closing = usePlatformClosing()

	if (!closing?.active) {
		return null
	}

	return (
		<Banner live="polite">
			<Icon name="circle-info" variant="regular" />
			<span className="text-body-sm">
				<span className="text-label-md">{closing.title}.</span>{" "}
				Read-only until {PLATFORM_CLOSING.exportUntilLabel}.{" "}
				<Link to="/closing" className="underline underline-offset-2">
					What this means
				</Link>
				{" · "}
				<Link to="/export-wallet" className="underline underline-offset-2">
					Export wallet
				</Link>
			</span>
		</Banner>
	)
}

export default PlatformClosingBanner
