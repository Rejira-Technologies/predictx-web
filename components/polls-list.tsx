"use client"

import { useMemo, useState } from "react"
import { PollCard } from "./poll-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import type { Poll, PollCategory } from "@/lib/mock-data"

interface PollsListProps {
  matchId: string
  /** Optional fixture-scoped polls; falls back to legacy seed fixtures only when explicitly matched. */
  polls?: ReadonlyArray<Poll>
}

// ── Category config ────────────────────────────────────────────────────────
// Mirrors the PollCategory enum from lib/mock-data.ts so every category
// that can be created is also selectable here. Adding a new PollCategory
// variant only requires updating this map — no other file needs touching.
const CATEGORY_CONFIG: Record<
  PollCategory | "all",
  { label: string; emptyMessage: string }
> = {
  all: {
    label: "All Polls",
    emptyMessage: "No polls available for this fixture yet.",
  },
  player_event: {
    label: "Player Events",
    emptyMessage: "No player event polls for this fixture.",
  },
  team_event: {
    label: "Team Events",
    emptyMessage: "No team event polls for this fixture.",
  },
  score_prediction: {
    label: "Score Predictions",
    emptyMessage: "No score prediction polls for this fixture.",
  },
  other: {
    label: "Other",
    emptyMessage: "No other polls for this fixture right now.",
  },
}

// Ordered keys — "all" first, then canonical enum values
const CATEGORY_KEYS = [
  "all",
  "player_event",
  "team_event",
  "score_prediction",
  "other",
] as const

type FilterKey = (typeof CATEGORY_KEYS)[number]

// ── Hardcoded seed data (uses canonical PollCategory enum values) ──────────
const LEGACY_SEED_POLLS: ReadonlyArray<Poll> = [
  {
    id: "legacy-1",
    matchId: "match-palmer-fixture",
    category: "player_event",
    question: "Will Palmer score a goal?",
    yesPool: 7000,
    noPool: 3000,
    participants: 67,
    stakeCount: 0,
    stakers: [],
    status: "active",
    timeLeft: "2h 34m",
    lockTime: "kickoff",
    recentActivity: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "legacy-2",
    matchId: "match-rashford-fixture",
    category: "player_event",
    question: "Will Rashford be subbed out?",
    yesPool: 2100,
    noPool: 3200,
    participants: 38,
    stakeCount: 0,
    stakers: [],
    status: "active",
    timeLeft: "2h 34m",
    lockTime: "60min",
    recentActivity: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "legacy-3",
    matchId: "match-chelsea-fixture",
    category: "team_event",
    question: "Will Chelsea win by 2+ goals?",
    yesPool: 1800,
    noPool: 2400,
    participants: 29,
    stakeCount: 0,
    stakers: [],
    status: "active",
    timeLeft: "2h 34m",
    lockTime: "kickoff",
    recentActivity: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "legacy-4",
    matchId: "match-goals-fixture",
    category: "score_prediction",
    question: "Will there be 3+ goals total?",
    yesPool: 4200,
    noPool: 1900,
    participants: 52,
    stakeCount: 0,
    stakers: [],
    status: "active",
    timeLeft: "2h 34m",
    lockTime: "kickoff",
    recentActivity: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "legacy-5",
    matchId: "match-fernandes-fixture",
    category: "player_event",
    question: "Will Bruno Fernandes get a yellow card?",
    yesPool: 1500,
    noPool: 1700,
    participants: 24,
    stakeCount: 0,
    stakers: [],
    status: "active",
    timeLeft: "2h 34m",
    lockTime: "halftime",
    recentActivity: "",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
]

// ── Component ──────────────────────────────────────────────────────────────
export function PollsList({ matchId, polls }: PollsListProps) {
  const [activeCategory, setActiveCategory] = useState<FilterKey>("all")

  const matchPolls = useMemo(() => {
    const source = polls ?? LEGACY_SEED_POLLS
    return source.filter((poll) => poll.matchId === matchId)
  }, [matchId, polls])

  const countsByCategory = useMemo(() => {
    const counts: Record<FilterKey, number> = {
      all: matchPolls.length,
      player_event: 0,
      team_event: 0,
      score_prediction: 0,
      other: 0,
    }

    for (const poll of matchPolls) {
      counts[poll.category] += 1
    }

    return counts
  }, [matchPolls])

  return (
    <div>
      <Tabs
        value={activeCategory}
        onValueChange={(v) => setActiveCategory(v as FilterKey)}
        className="w-full"
      >
        <TabsList className="bg-surface border border-border mb-6 flex-wrap h-auto">
          {CATEGORY_KEYS.map((key) => (
            <TabsTrigger
              key={key}
              value={key}
              className="data-[state=active]:bg-primary data-[state=active]:text-background font-bold uppercase text-xs tracking-wider gap-1.5"
            >
              <span>{CATEGORY_CONFIG[key].label}</span>
              <span className="opacity-75">({countsByCategory[key]})</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {CATEGORY_KEYS.map((key) => {
          const categoryPolls =
            key === "all"
              ? matchPolls
              : matchPolls.filter((poll) => poll.category === key)

          return (
            <TabsContent
              key={key}
              value={key}
              forceMount
              className="space-y-4"
            >
              {categoryPolls.length > 0 ? (
                categoryPolls.map((poll) => (
                  <PollCard key={poll.id} poll={poll} matchId={poll.matchId} />
                ))
              ) : (
                <div
                  role="status"
                  className="rounded border border-dashed border-border bg-surface/60 px-6 py-10 text-center"
                >
                  <p className="text-sm font-medium text-foreground">
                    {CATEGORY_CONFIG[key].emptyMessage}
                  </p>
                  {activeCategory !== "all" && countsByCategory.all > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveCategory("all")}
                      className="mt-3 text-xs font-bold uppercase tracking-wider text-primary underline-offset-4 hover:underline"
                    >
                      View all {countsByCategory.all} polls
                    </button>
                  )}
                </div>
              )}
            </TabsContent>
          )
        })}
      </Tabs>
    </div>
  )
}