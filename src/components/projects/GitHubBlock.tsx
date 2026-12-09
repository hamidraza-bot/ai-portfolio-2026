import { ArrowUpRight, GitFork, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { profile } from '../../data/profile'
import {
  fallbackRepos,
  fetchContributions,
  fetchLiveRepos,
  formatRepoDate,
  type ContributionData,
  type ContributionDay,
  type LiveRepo,
} from '../../lib/github'
import { GlassCard } from '../GlassCard'
import { Reveal } from '../Reveal'

type LoadState = 'loading' | 'live' | 'fallback'

const LEVEL_CLASSES = [
  'bg-white/[0.06]',
  'bg-accent/25',
  'bg-accent/45',
  'bg-accent/70',
  'bg-accent2',
] as const

/** Group contribution days into Sunday-start weeks (53 max), null-padded. */
function buildWeeks(days: ContributionDay[]): (ContributionDay | null)[][] {
  if (days.length === 0) return []
  const firstWeekday = new Date(`${days[0].date}T00:00:00`).getDay()
  const padded: (ContributionDay | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...days,
  ]
  const weeks: (ContributionDay | null)[][] = []
  for (let i = 0; i < padded.length; i += 7) {
    const week = padded.slice(i, i + 7)
    while (week.length < 7) week.push(null)
    weeks.push(week)
  }
  return weeks.slice(-53)
}

/** Strip markdown syntax some repo descriptions carry (e.g. "## 🚀 Day 5 — …"). */
function cleanDescription(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function repoDescription(repo: LiveRepo): string {
  const live = repo.description?.trim() ?? ''
  const looksMarkdown = /(^|\s)#{1,6}\s/.test(live) || live.includes('**')
  if (!live || looksMarkdown) {
    const snapshot = profile.github.repos.find((r) => r.name === repo.name)?.desc
    if (snapshot) return snapshot
  }
  const cleaned = cleanDescription(live)
  return cleaned.length >= 12 ? cleaned : 'Open-source build — see the repo for details.'
}

function RepoCard({ repo }: { repo: LiveRepo }) {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${repo.name} repository on GitHub`}
      className="group block h-full"
    >
      <GlassCard className="flex h-full flex-col p-5 transition-colors duration-200 group-hover:border-accent/40">
        <span className="flex items-start justify-between gap-3">
          <span className="break-all font-mono text-sm font-semibold text-accent">
            {repo.name}
          </span>
          <ArrowUpRight
            size={15}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
          />
        </span>
        <span className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
          {repoDescription(repo)}
        </span>
        <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] uppercase tracking-widest text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
            {repo.language}
          </span>
          <span className="inline-flex items-center gap-1">
            <Star size={12} aria-hidden="true" />
            {repo.stars}
          </span>
          <span className="inline-flex items-center gap-1">
            <GitFork size={12} aria-hidden="true" />
            {repo.forks}
          </span>
          <span>Updated {formatRepoDate(repo.updatedAt)}</span>
        </span>
      </GlassCard>
    </a>
  )
}

function RepoSkeleton() {
  return (
    <div className="glass h-full rounded-3xl p-5" aria-hidden="true">
      <div className="h-4 w-2/3 animate-pulse rounded bg-white/10" />
      <div className="mt-3 h-3 w-full animate-pulse rounded bg-white/[0.07]" />
      <div className="mt-2 h-3 w-5/6 animate-pulse rounded bg-white/[0.07]" />
      <div className="mt-5 h-3 w-1/2 animate-pulse rounded bg-white/[0.07]" />
    </div>
  )
}

function Heatmap({ data }: { data: ContributionData }) {
  const weeks = buildWeeks(data.days)
  return (
    <div>
      <div
        className="no-scrollbar overflow-x-auto pb-1"
        role="img"
        aria-label={`Contribution heatmap: ${data.total} contributions in the last year`}
      >
        <div className="flex w-max gap-[3px]">
          {weeks.map((week, weekIndex) => (
            <div key={`week-${weekIndex}`} className="flex flex-col gap-[3px]">
              {week.map((day, dayIndex) =>
                day ? (
                  <span
                    key={day.date}
                    title={`${formatRepoDate(day.date)}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}
                    className={`h-[10px] w-[10px] rounded-[2px] ${LEVEL_CLASSES[day.level]}`}
                  />
                ) : (
                  <span key={`pad-${weekIndex}-${dayIndex}`} className="h-[10px] w-[10px]" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-widest text-muted">
          {data.total} contributions · last year
        </p>
        <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted">
          Less
          {LEVEL_CLASSES.map((levelClass) => (
            <span key={levelClass} className={`h-[10px] w-[10px] rounded-[2px] ${levelClass}`} aria-hidden="true" />
          ))}
          More
        </p>
      </div>
    </div>
  )
}

/**
 * GitHub live block (spec §5.5): latest repos + contribution heatmap
 * fetched live, sessionStorage-cached, with skeleton loaders and a
 * profile.ts snapshot fallback on any failure. No error reaches the
 * console — failures resolve to the fallback UI.
 */
export function GitHubBlock() {
  const [repoState, setRepoState] = useState<LoadState>('loading')
  const [repos, setRepos] = useState<LiveRepo[]>([])
  const [contribState, setContribState] = useState<LoadState>('loading')
  const [contributions, setContributions] = useState<ContributionData | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    fetchLiveRepos(profile.githubUsername, controller.signal)
      .then((live) => {
        if (!active) return
        setRepos(live)
        setRepoState('live')
      })
      .catch(() => {
        if (!active) return
        setRepos(fallbackRepos())
        setRepoState('fallback')
      })

    fetchContributions(profile.githubUsername, controller.signal)
      .then((data) => {
        if (!active) return
        setContributions(data)
        setContribState('live')
      })
      .catch(() => {
        if (!active) return
        setContributions(null)
        setContribState('fallback')
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const isLive = repoState === 'live' && contribState === 'live'
  const statusLabel =
    repoState === 'loading' || contribState === 'loading'
      ? 'Syncing…'
      : isLive
        ? 'Live from GitHub'
        : 'Profile snapshot'

  return (
    <div className="mt-16 md:mt-20">
      <Reveal index={0}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h3 className="font-display text-2xl uppercase tracking-tight text-ink md:text-3xl">
            On <span className="text-gradient">GitHub</span>
          </h3>
          <span
            className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted"
            role="status"
          >
            <span
              className={`h-2 w-2 rounded-full ${isLive ? 'bg-accent' : 'bg-accent2'}`}
              aria-hidden="true"
            />
            {statusLabel}
          </span>
          <a
            href={profile.social.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-accent transition-colors duration-200 hover:text-accent2"
          >
            @{profile.githubUsername}
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          {profile.github.publicRepos} public repos ·{' '}
          {contributions?.total ?? profile.github.contributionsLastYear} contributions last
          year · {profile.github.pinned.length} pinned ·{' '}
          {profile.github.achievements.join(' · ')}
        </p>
      </Reveal>

      <Reveal index={1}>
        <div
          className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Latest GitHub repositories"
          aria-busy={repoState === 'loading'}
        >
          {repoState === 'loading'
            ? Array.from({ length: 6 }, (_, i) => <RepoSkeleton key={`skeleton-${i}`} />)
            : repos.map((repo) => <RepoCard key={repo.name} repo={repo} />)}
        </div>
        {repoState === 'fallback' ? (
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            Live feed unavailable — showing the latest profile snapshot.
          </p>
        ) : null}
      </Reveal>

      <Reveal index={2}>
        <GlassCard className="mt-6 p-5 md:p-6">
          <p className="hud-label">Contribution activity</p>
          <div className="mt-4" aria-busy={contribState === 'loading'}>
            {contribState === 'loading' ? (
              <div className="space-y-2" aria-hidden="true">
                {Array.from({ length: 4 }, (_, i) => (
                  <div key={`heat-skeleton-${i}`} className="h-3 animate-pulse rounded bg-white/[0.07]" />
                ))}
              </div>
            ) : contributions ? (
              <Heatmap data={contributions} />
            ) : (
              <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
                <p className="font-display text-5xl leading-none text-accent">
                  {profile.github.contributionsLastYear}
                </p>
                <p className="max-w-md text-sm leading-relaxed text-muted">
                  contributions in the last year across {profile.github.publicRepos} public
                  repositories. The live heatmap could not load right now — the full graph is on
                  the GitHub profile.
                </p>
              </div>
            )}
          </div>
        </GlassCard>
      </Reveal>
    </div>
  )
}
