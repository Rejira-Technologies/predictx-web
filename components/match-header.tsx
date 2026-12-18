"use client"

import { Calendar, Clock, MapPin, Trophy, Users } from "lucide-react"
import { useMemo } from "react"
import { useMockData } from "@/hooks/use-mock-data"
import { CountdownTimer } from "@/components/shared/countdown-timer"
import { TeamBadge } from "@/components/shared/team-badge"
import { getTeamColor } from "@/lib/team-colors"

interface MatchHeaderProps {
  matchId: string
}

interface PollLike {
  participants?: number
  yesPool: number
  noPool: number
  stakers?: ReadonlyArray<string>
  wallets?: ReadonlyArray<string>
}

interface ParticipantMetric {
  label: string
  value: number
  title: string
}

const usdCurrencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function formatUsdPool(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0
  return usdCurrencyFormatter.format(safeAmount)
}

function getParticipantMetric(polls: ReadonlyArray<PollLike>): ParticipantMetric {
  const uniqueWallets = new Set<string>()
  let hasWalletLists = false

  for (const poll of polls) {
    const entries = poll.stakers ?? poll.wallets
    if (Array.isArray(entries) && entries.length > 0) {
      hasWalletLists = true
      for (const wallet of entries) {
        const normalized = wallet.trim().toLowerCase()
        if (normalized) {
          uniqueWallets.add(normalized)
        }
      }
    }
  }

  if (hasWalletLists) {
    return {
      label: "Unique Participants",
      value: uniqueWallets.size,
      title: "Distinct wallet addresses across all polls on this match",
    }
  }

  const totalParticipations = polls.reduce((sum, poll) => {
    const count = typeof poll.participants === "number" && Number.isFinite(poll.participants)
      ? poll.participants
      : 0
    return sum + count
  }, 0)

  return {
    label: "Poll Participations",
    value: totalParticipations,
    title: "Sum of per-poll participant counts (includes seeded baselines and repeat wallets)",
  }
}

function StatusBadge({ status }: { status: string }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-success/15 text-success border border-success/40">
        <span className="w-2 h-2 rounded-full bg-success animate-pulse shrink-0" />
        Live Now
      </span>
    )
  }

  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-white/10 text-muted-foreground border border-border">
        Completed
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-primary/15 text-primary border border-primary/40">
      <Clock className="w-3.5 h-3.5" />
      Upcoming
    </span>
  )
}

export function MatchHeader({ matchId }: MatchHeaderProps) {
  const getMatch = useMockData((state) => state.getMatch)
  const getPolls = useMockData((state) => state.getPolls)

  const match = getMatch(matchId)
  const polls = useMemo(
    () => getPolls(matchId) as ReadonlyArray<PollLike>,
    [getPolls, matchId]
  )

  const totalPool = useMemo(
    () =>
      polls.reduce((sum, p) => {
        const yes = Number.isFinite(p.yesPool) ? p.yesPool : 0
        const no = Number.isFinite(p.noPool) ? p.noPool : 0
        return sum + yes + no
      }, 0),
    [polls]
  )

  const participantMetric = useMemo(() => getParticipantMetric(polls), [polls])

  if (!match) return null

  const formattedTotalPool = formatUsdPool(totalPool)

  const isLive = match.status === "live"
  const isCompleted = match.status === "completed"
  const isUpcoming = match.status === "upcoming"
  const showScore = (isLive || isCompleted) && Boolean(match.score)

  const homeTeam = {
    id: `home-${match.id}`,
    name: match.homeTeam,
    primaryColor: getTeamColor(match.homeTeam),
  }

  const awayTeam = {
    id: `away-${match.id}`,
    name: match.awayTeam,
    primaryColor: getTeamColor(match.awayTeam),
  }

  const kickoff = new Date(match.kickoff)
  const formattedDate = kickoff.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
  const formattedTime = kickoff.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  })

  return (
    <div className="bg-background-secondary border-b border-primary/20">
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-gold" />
            <span className="text-sm font-bold text-gold uppercase tracking-wider">
              {match.league ?? "Football"}
            </span>
          </div>

          <StatusBadge status={match.status} />
        </div>

        {/* Fixture Page Title (accessible and visual #314) */}
        <h1 className="sr-only">
          {match.homeTeam} vs {match.awayTeam}
        </h1>

        <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-8 items-center mb-8">
          {/* Home Team */}
          <div className="flex flex-col items-center lg:items-end text-center lg:text-right gap-3">
            <div className="flex items-center gap-3 px-6 py-3 bg-surface clip-corner-lg border border-primary/30">
              <TeamBadge team={homeTeam} size="md" className="lg:hidden" />
              <h2 className="font-display text-3xl sm:text-5xl font-black uppercase text-primary text-glow-cyan">
                {match.homeTeam}
              </h2>
              <TeamBadge team={homeTeam} size="md" className="hidden lg:inline-flex" />
            </div>
            {showScore && match.score && (
              <div className="font-display text-4xl font-black text-foreground">
                {match.score.home}
              </div>
            )}
            <div className="text-sm text-muted-foreground">Home</div>
          </div>

          {/* Center Score / Countdown / VS */}
          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-24 h-24 rounded-full bg-surface border-4 border-primary flex items-center justify-center glow-cyan">
              <span className="font-display text-3xl font-black text-primary">VS</span>
            </div>

            {isLive && (
              <span className="text-success font-mono font-bold text-xs uppercase tracking-widest">
                In Play
              </span>
            )}

            {isUpcoming && (
              <CountdownTimer
                targetTime={match.kickoff}
                compact
                className="text-primary font-mono text-base"
              />
            )}
          </div>

          {/* Away Team */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left gap-3">
            <div className="flex items-center gap-3 px-6 py-3 bg-surface clip-corner-lg border border-primary/30">
              <TeamBadge team={awayTeam} size="md" />
              <h2 className="font-display text-3xl sm:text-5xl font-black uppercase text-primary text-glow-cyan">
                {match.awayTeam}
              </h2>
            </div>
            {showScore && match.score && (
              <div className="font-display text-4xl font-black text-foreground">
                {match.score.away}
              </div>
            )}
            <div className="text-sm text-muted-foreground">Away</div>
          </div>
        </div>

        {/* Match Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3 px-4 py-3 bg-surface rounded clip-corner border border-border">
            <Calendar className="h-5 w-5 text-primary" />
            <div>
              <div className="text-xs text-muted-foreground">Date &amp; Time</div>
              <div className="font-bold">
                {formattedDate} &bull; {formattedTime}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 bg-surface rounded clip-corner border border-border">
            <MapPin className="h-5 w-5 text-primary" />
            <div>
              <div className="text-xs text-muted-foreground">Venue</div>
              <div className="font-bold">{match.venue}</div>
            </div>
          </div>

          <div
            className="flex items-center gap-3 px-4 py-3 bg-surface rounded clip-corner border border-border"
            title={participantMetric.title}
          >
            <Users className="h-5 w-5 text-success" />
            <div>
              <div className="text-xs text-muted-foreground">{participantMetric.label}</div>
              <div className="font-bold text-success">
                {participantMetric.value.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3 bg-surface rounded clip-corner border border-border">
            <Trophy className="h-5 w-5 text-gold" />
            <div>
              <div className="text-xs text-muted-foreground">Total Pool</div>
              <div className="font-bold text-gold">{formattedTotalPool}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}