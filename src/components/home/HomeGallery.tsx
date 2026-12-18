/**
 * HomeGallery Component
 * Gallery-first public homepage for unauthenticated visitors. Alternates
 * section types (work grids, marketing bands, featured artist, creators,
 * discover) for a varied, marketplace-style rhythm. Full narrative: /about.
 */

import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { usePrivy } from '@privy-io/react-auth'
import { Reveal } from '@cdecaire/sable'
import { Region } from '@cdecaire/sable/layout'
import { getTrendingPosts, getNewPosts, getMintingNowPosts } from '@/server/functions/explore'
import { toGalleryPost } from '@/components/gallery/mapPost'
import { Button } from '@/components/ui/button'
import { CuratedRowPreview } from './CuratedRowPreview'
import { HomeCtaBand } from './HomeCtaBand'
import { ArtistShowcase } from './ArtistShowcase'
import { CategorySpotlight } from './CategorySpotlight'
import { TrendingCreatorsRow } from './TrendingCreatorsRow'
import { BrowseCategories } from './BrowseCategories'
import { PublicHeader, PUBLIC_NAV_ITEMS } from '@/components/layout/PublicHeader'
import { Footer } from '@/components/layout/Footer'
import { PLATFORM_CLOSING } from '@/config/closing'
import { useIsPlatformClosing } from '@/hooks/usePlatformClosing'

const PREVIEW_LIMIT = 8

// Category featured in the "Curated" spotlight. Category-derived, not
// human-curated — swap freely or wire to admin curation later.
const SPOTLIGHT_CATEGORY = 'Digital Art'

export function HomeGallery() {
  const { login, ready, authenticated } = usePrivy()
  // Closing mode: hero + marketing bands are replaced by the closing notice
  const isClosing = useIsPlatformClosing()

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ['home-trending-preview'],
    queryFn: async () => {
      const result = await getTrendingPosts({
        data: { limit: PREVIEW_LIMIT, offset: 0 },
      } as never)
      if (!result.success) throw new Error(result.error || 'Failed to fetch trending posts')
      return result
    },
    staleTime: 1000 * 60 * 5,
  })

  const { data: mintingData, isLoading: mintingLoading } = useQuery({
    queryKey: ['home-minting-preview'],
    queryFn: async () => {
      const result = await getMintingNowPosts({
        data: { limit: PREVIEW_LIMIT },
      } as never)
      if (!result.success) throw new Error(result.error || 'Failed to fetch live mints')
      return result
    },
    staleTime: 1000 * 60, // mint windows are time-sensitive
  })

  const { data: newData, isLoading: newLoading } = useQuery({
    queryKey: ['home-new-preview'],
    queryFn: async () => {
      const result = await getNewPosts({
        data: { limit: PREVIEW_LIMIT },
      } as never)
      if (!result.success) throw new Error(result.error || 'Failed to fetch new posts')
      return result
    },
    staleTime: 1000 * 60 * 5,
  })

  const trendingPosts = (trendingData?.posts ?? []).map(toGalleryPost)
  const mintingPosts = (mintingData?.posts ?? []).map(toGalleryPost)
  const newPosts = (newData?.posts ?? []).map(toGalleryPost)

  // When trending falls back to recent posts it already IS the "New" row —
  // skip the duplicate section
  const showNewRow = !trendingData?.isFallback

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <PublicHeader navItems={PUBLIC_NAV_ITEMS} />

      {/* Fluid page — max-width is opt-in per region on Desperse, and a gallery
          earns the full canvas. Every section is a direct child so self-hiding
          sections (no data) collapse cleanly; `space-y` owns the rhythm, so a
          vanished section never leaves an empty gap. Inset sections carry their
          own px; bands break full-bleed. */}
      <main className="flex-1 pt-28 pb-24">
        <div className="space-y-16 md:space-y-24">
          {/* Hero — one-time entrance, the marketing surface DESIGN.md carves
              out for physical motion */}
          {isClosing ? (
            <ClosingHero />
          ) : (
            <Region as="section" inset={false} className="px-6 md:px-10">
              <Reveal>
                <h1 className="text-display-3xl">
                  Create. Collect. <span className="text-muted-foreground">Own.</span>
                </h1>
                <p className="mt-4 text-body-lg text-muted-foreground max-w-xl">
                  Where creative work becomes collectible. Publish your art, mint
                  editions, and collect directly from the artists you love — onchain,
                  in seconds.
                </p>
                <div className="mt-8 flex items-center gap-6">
                  {authenticated ? (
                    <Button size="cta" className="hover:scale-105 active:scale-[0.98]" asChild>
                      <Link to="/">Go to Feed</Link>
                    </Button>
                  ) : (
                    <Button
                      size="cta"
                      className="hover:scale-105 active:scale-[0.98]"
                      onClick={() => login()}
                      disabled={!ready}
                    >
                      Get Started
                    </Button>
                  )}
                  <Link
                    to="/explore"
                    className="text-label-lg text-muted-foreground hover:text-foreground motion-interactive"
                  >
                    Explore the gallery <span aria-hidden="true">&rarr;</span>
                  </Link>
                </div>
              </Reveal>
            </Region>
          )}

          {/* Trending — work grid (self-hides if empty) */}
          <CuratedRowPreview
            title={trendingData?.sectionTitle ?? 'Trending'}
            posts={trendingPosts}
            isLoading={trendingLoading}
            viewAllTab="trending"
            eager
          />

          {/* Marketing callout — the one filled band (hidden while closing) */}
          {!isClosing && <HomeCtaBand />}

          {/* Minting Now — work grid (often empty; self-hides; hidden while closing) */}
          {!isClosing && (
            <CuratedRowPreview
              title="Minting Now"
              posts={mintingPosts}
              isLoading={mintingLoading && !mintingData}
              viewAllTab="minting"
            />
          )}

          {/* Featured artist (self-hides if none qualifies) */}
          <ArtistShowcase />

          {/* Curated category spotlight (self-hides if empty) */}
          <CategorySpotlight category={SPOTLIGHT_CATEGORY} limit={PREVIEW_LIMIT} />

          {/* Trending creators (self-hides if none) */}
          <TrendingCreatorsRow />

          {/* New — work grid */}
          {showNewRow && (
            <CuratedRowPreview
              title="New"
              posts={newPosts}
              isLoading={newLoading}
              viewAllTab="new"
            />
          )}

          {/* Discover by category — static, always present */}
          <BrowseCategories />

          {/* Creator recruitment — quiet band, full story lives at /about (hidden while closing) */}
          {!isClosing && (
            <Region as="section" inset={false} className="px-6 md:px-10">
              <Reveal className="border-t border-border pt-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h2 className="text-heading-2">Made by an artist? Keep 95%.</h2>
                  <p className="mt-2 text-body-md text-muted-foreground max-w-lg">
                    Publish free posts, open editions, or limited drops — collectors
                    mint directly from you. No ads, no algorithms, no middlemen.
                  </p>
                </div>
                <Link
                  to="/about"
                  className="text-label-lg text-muted-foreground hover:text-foreground motion-interactive shrink-0"
                >
                  How Desperse works <span aria-hidden="true">&rarr;</span>
                </Link>
              </Reveal>
            </Region>
          )}
        </div>
      </main>

      <Footer showCta={false} fluid />
    </div>
  )
}

/**
 * Closing notice hero — replaces the marketing hero while PLATFORM_CLOSING is on.
 */
function ClosingHero() {
  return (
    <Region as="section" inset={false} className="px-6 md:px-10">
      <div className="max-w-2xl">
        <p className="text-label-md text-muted-foreground">
          Read-only since {PLATFORM_CLOSING.readOnlySinceLabel}
        </p>
        <h1 className="mt-3 text-display-3xl">{PLATFORM_CLOSING.title}</h1>
        <p className="mt-4 text-body-lg text-muted-foreground">
          Thank you to everyone who created and collected here. Desperse is now
          read-only and will shut down on {PLATFORM_CLOSING.exportUntilLabel}.
          Please export your wallet or move your assets before then.
        </p>

        <h2 className="mt-10 text-heading-3">What still works until {PLATFORM_CLOSING.exportUntilLabel}</h2>
        <ul className="mt-3 list-disc pl-6 space-y-1 text-body-md text-muted-foreground">
          <li>Logging in and browsing posts and profiles</li>
          <li>Exporting your wallet's private key</li>
          <li>Sending SOL, USDC and SKR out of your wallet</li>
          <li>Downloading gated files you own</li>
          <li>Deleting your posts or your account</li>
        </ul>
        <p className="mt-3 text-body-md text-muted-foreground">
          New posts, collecting, edition sales, tips and new messages are closed.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-6">
          <Button size="cta" asChild>
            <Link to="/export-wallet">Export your wallet</Link>
          </Button>
          <Link
            to="/closing"
            className="text-label-lg text-muted-foreground hover:text-foreground motion-interactive"
          >
            Read more <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>
    </Region>
  )
}
