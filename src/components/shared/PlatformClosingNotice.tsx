/**
 * Platform closing notice
 * Replaces creation surfaces (e.g. /create) while Desperse is read-only.
 */

import { EmptyState } from "@/components/shared/EmptyState"
import { Icon } from "@/components/ui/icon"
import { PLATFORM_CLOSING } from "@/config/closing"

interface PlatformClosingNoticeProps {
	title?: string
}

export function PlatformClosingNotice({
	title = "New posts are closed",
}: PlatformClosingNoticeProps) {
	return (
		<EmptyState
			icon={<Icon name="circle-info" variant="regular" />}
			title={title}
			description={PLATFORM_CLOSING.message}
			action={{ label: "Export your wallet", to: PLATFORM_CLOSING.exportPath }}
			secondaryAction={{ label: "What this means", to: PLATFORM_CLOSING.infoPath }}
		/>
	)
}

export default PlatformClosingNotice
