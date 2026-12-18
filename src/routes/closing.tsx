/**
 * Closing FAQ
 * Plain explainer for the platform shutdown. Renders regardless of the
 * PLATFORM_CLOSING flag so the link in announcements always works.
 */

import { createFileRoute, Link } from "@tanstack/react-router"
import { StaticPageLayout } from "@/components/layout/StaticPageLayout"
import { PLATFORM_CLOSING } from "@/config/closing"

const SUPPORT_EMAIL = "support@desperse.app"

export const Route = createFileRoute("/closing")({
	head: () => ({
		meta: [
			{ title: `${PLATFORM_CLOSING.title} | Desperse` },
			{ name: "description", content: PLATFORM_CLOSING.message },
			{ property: "og:title", content: PLATFORM_CLOSING.title },
			{ property: "og:description", content: PLATFORM_CLOSING.message },
			{ property: "og:url", content: PLATFORM_CLOSING.infoUrl },
		],
	}),
	component: ClosingPage,
})

function ClosingPage() {
	const { readOnlySinceLabel, exportUntilLabel } = PLATFORM_CLOSING

	return (
		<StaticPageLayout>
			<article className="max-w-none [&>p]:text-body-lg [&>p]:mb-4 [&>ul]:mb-4 [&>ul]:pl-6 [&>ul]:list-disc [&>ul]:space-y-1 [&>ol]:mb-4 [&>ol]:pl-6 [&>ol]:list-decimal [&>ol]:space-y-3 [&_li]:text-body-lg">
				<h1 className="text-heading-1 mb-2">{PLATFORM_CLOSING.title}</h1>
				<p className="text-body-sm! text-muted-foreground mb-8">
					Read-only since {readOnlySinceLabel}. Shutting down {exportUntilLabel}.
				</p>

				<p>
					Thank you to everyone who created, collected, and supported artists on
					Desperse. We have decided to close the platform. This page explains
					what that means and how to take your wallet, assets, and files with
					you.
				</p>

				<h2 className="text-heading-2 mt-12 mb-3">What is happening and when</h2>
				<ul>
					<li>
						<strong>{readOnlySinceLabel}:</strong> Desperse became read-only.
						New posts, collecting, edition sales, tips, comments, likes, follows,
						new messages, and uploads are turned off.
					</li>
					<li>
						<strong>Until {exportUntilLabel}:</strong> you can still log in,
						browse, export your wallet, send funds out, and download files you
						own.
					</li>
					<li>
						<strong>{exportUntilLabel}:</strong> Desperse shuts down. The website
						and apps will stop working after this date.
					</li>
				</ul>

				<h2 className="text-heading-2 mt-12 mb-3">What still works</h2>
				<ul>
					<li>Logging in and browsing posts and profiles</li>
					<li>Exporting your embedded wallet's private key</li>
					<li>Sending SOL, USDC, and SKR to another wallet</li>
					<li>Downloading gated files you own</li>
					<li>Deleting your posts or your account</li>
					<li>Unliking, unfollowing, and managing notifications</li>
				</ul>

				<h2 className="text-heading-2 mt-12 mb-3">How to take your assets with you</h2>
				<ol>
					<li>
						<strong>Export your private key (recommended).</strong> Go to{" "}
						<Link to="/export-wallet" className="underline underline-offset-2">
							Export wallet
						</Link>{" "}
						(or Settings → Account → Wallets) and export your Desperse wallet's
						private key. Import it into a Solana wallet such as Phantom or
						Solflare. This moves everything at once: your SOL, USDC, SKR,
						collectibles, and editions all live at that same wallet address.
					</li>
					<li>
						<strong>Send funds out.</strong> If you only want to move tokens,
						use Send in your Desperse wallet to transfer SOL, USDC, or SKR to
						another wallet you control.
					</li>
					<li>
						<strong>Download your files.</strong> If you own editions or
						collectibles with downloadable files, open the post and download
						them before {exportUntilLabel}.
					</li>
				</ol>

				<h2 className="text-heading-2 mt-12 mb-3">If you logged in with an external wallet</h2>
				<p>
					If you connected Phantom, Solflare, or another Solana wallet to log in,
					you already hold your keys. Your collectibles, editions, and tokens are
					in that wallet and stay there. There is nothing to export.
				</p>

				<h2 className="text-heading-2 mt-12 mb-3">For creators</h2>
				<ul>
					<li>
						Your NFTs live on Solana and will keep existing after Desperse shuts
						down. The media and metadata Desperse hosts stay online until{" "}
						{exportUntilLabel}.
					</li>
					<li>
						Download copies of your original work before then. Edition creators
						are update delegates on their collections, so you can re-host your
						media elsewhere and point your metadata to the new location yourself
						with standard Solana tools.
					</li>
				</ul>

				<h2 className="text-heading-2 mt-12 mb-3">Questions</h2>
				<p>
					Email{" "}
					<a href={`mailto:${SUPPORT_EMAIL}`} className="underline underline-offset-2">
						{SUPPORT_EMAIL}
					</a>
					. We will keep answering until {exportUntilLabel}.
				</p>
			</article>
		</StaticPageLayout>
	)
}
