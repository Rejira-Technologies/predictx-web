"use client"

import { useMemo, useState, useEffect } from "react"
import { Flame } from "lucide-react"
import { PollCard } from "@/components/match/poll-card"
import { PollCardSkeleton } from "@/components/ui/skeleton-card"
import { GamingButton } from "@/components/shared/gaming-button"
import { useMockData } from "@/hooks/use-mock-data"

/** Number of trending polls shown; also drives the skeleton placeholder count. */
const TRENDING_POLL_LIMIT = 6

/**
 * TrendingPolls
 *
 * Subscribes narrowly to only the polls slice of the store so re-renders are
 * triggered by actual pool/poll mutations rather than any store change.
 *
 * The ranking is recomputed inside useMemo with `polls` as the dependency, so
 * staking on a poll correctly moves it up the trending list within the same
 * session. Ties are broken by poll id for a stable sort.
 */
export function TrendingPolls() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Narrow subscription — only re-render when the polls array reference changes.
  const polls = useMockData((state) => state.polls)
  // getMatch is a stable selector function; subscribe to it separately.
  const getMatch = useMockData((state) => state.getMatch)

  // Recompute ranking whenever the polls array changes (pool mutations, new polls, etc.)
  const trendingPolls = useMemo(
    () =>
      [...polls]
        .filter((p) => p.status === "active")
        .sort((a, b) => {
          const poolDiff = (b.yesPool + b.noPool) - (a.yesPool + a.noPool)
          // Stable tie-break by id so ordering is deterministic for equal pools.
          return poolDiff !== 0 ? poolDiff : a.id.localeCompare(b.id)
        })
        .slice(0, TRENDING_POLL_LIMIT),
    [polls],
  )

  // Resolve matches up front so a poll whose match is missing (seed or
  // persisted-data drift) is dropped loudly instead of leaving a silent hole
  // in the grid — and `isHottest` always lands on a rendered card.
  const trendingCards = useMemo(
    () =>
      trendingPolls.flatMap((poll) => {
        const match = getMatch(poll.matchId)
        if (!match) {
          console.warn(
            `TrendingPolls: skipping poll ${poll.id} — no match found for matchId ${poll.matchId}`,
          )
          return []
        }
        return [{ poll, match }]
      }),
    [trendingPolls, getMatch],
  )

  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        {/* Section header */}
        <div className="text-center mb-10 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <Flame className="h-7 w-7 text-gold text-glow-gold animate-pulse" />
            <h2 className="font-display text-3xl md:text-4xl font-black uppercase tracking-wider text-foreground">
              Trending Predictions
            </h2>
            <Flame className="h-7 w-7 text-gold text-glow-gold animate-pulse" />
          </div>

          <p className="text-muted-foreground text-sm uppercase tracking-widest">
            The most popular predictions right now
          </p>

          {/* Decorative divider */}
          <div className="flex items-center justify-center gap-4 pt-1">
            <div className="h-px w-24 bg-gradient-to-r from-transparent to-primary/50" />
            <div className="w-2 h-2 rounded-full bg-primary glow-cyan" />
            <div className="h-px w-24 bg-gradient-to-l from-transparent to-primary/50" />
          </div>
        </div>

        {/* Poll cards grid */}
        {!mounted ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: TRENDING_POLL_LIMIT }).map((_, i) => (
              <PollCardSkeleton key={i} />
            ))}
          </div>
        ) : trendingPolls.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center rounded-lg border border-border bg-surface/50">
            <p className="text-muted-foreground text-sm uppercase tracking-widest mb-6">
              No predictions are open right now
            </p>
            <GamingButton variant="primary" href="#matches">
              Browse matches
            </GamingButton>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trendingCards.map(({ poll, match }, index) => (
              <PollCard
                key={poll.id}
                poll={poll}
                match={match}
                isHottest={index === 0}
                animationDelay={index * 100}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
