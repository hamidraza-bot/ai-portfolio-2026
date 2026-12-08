import { profile } from '../data/profile'

/**
 * GitHub live-data layer (spec §5.5): recent repos from the GitHub REST
 * API plus a contribution heatmap from a public contributions API.
 * Every response is validated from `unknown` (no `any`), cached in
 * sessionStorage for 30 minutes, and every failure path falls back to
 * the snapshot stored in profile.ts — the UI never sees a thrown error.
 */

export interface LiveRepo {
  name: string
  description: string
  language: string
  stars: number
  forks: number
  /** ISO date string. */
  updatedAt: string
  url: string
}

export interface ContributionDay {
  date: string
  count: number
  /** Intensity 0–4 from the contributions API. */
  level: number
}

export interface ContributionData {
  total: number
  days: ContributionDay[]
}

const CACHE_TTL_MS = 30 * 60 * 1000
const REPOS_ENDPOINT = (username: string) =>
  `https://api.github.com/users/${username}/repos?sort=updated&per_page=6`
const CONTRIBUTIONS_ENDPOINT = (username: string) =>
  `https://github-contributions-api.jogruber.de/v4/${username}?y=last`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function asNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

interface CacheEntry {
  savedAt: number
  data: unknown
}

function readCache(key: string): unknown | null {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return null
    const entry = parsed as Partial<CacheEntry>
    if (typeof entry.savedAt !== 'number') return null
    if (Date.now() - entry.savedAt > CACHE_TTL_MS) return null
    return entry.data ?? null
  } catch {
    return null
  }
}

function writeCache(key: string, data: unknown): void {
  try {
    const entry: CacheEntry = { savedAt: Date.now(), data }
    window.sessionStorage.setItem(key, JSON.stringify(entry))
  } catch {
    /* cache is best-effort */
  }
}

function parseRepos(data: unknown): LiveRepo[] | null {
  if (!Array.isArray(data)) return null
  const repos: LiveRepo[] = []
  for (const item of data) {
    if (!isRecord(item)) continue
    const name = asString(item.name)
    const url = asString(item.html_url)
    if (!name || !url) continue
    repos.push({
      name,
      description: asString(item.description),
      language: asString(item.language) || 'Code',
      stars: asNumber(item.stargazers_count),
      forks: asNumber(item.forks_count),
      updatedAt: asString(item.updated_at),
      url,
    })
  }
  return repos.length > 0 ? repos.slice(0, 6) : null
}

function parseContributions(data: unknown): ContributionData | null {
  if (!isRecord(data) || !Array.isArray(data.contributions)) return null
  const days: ContributionDay[] = []
  for (const item of data.contributions) {
    if (!isRecord(item)) continue
    const date = asString(item.date)
    if (!date) continue
    days.push({
      date,
      count: asNumber(item.count),
      level: Math.min(4, Math.max(0, Math.round(asNumber(item.level)))),
    })
  }
  if (days.length === 0) return null
  const totalRecord = isRecord(data.total) ? data.total : null
  const total = totalRecord
    ? asNumber(totalRecord.lastYear)
    : days.reduce((sum, day) => sum + day.count, 0)
  return { total, days }
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  const data: unknown = await response.json()
  return data
}

/** Latest 6 repos from the live API; throws on failure (caller falls back). */
export async function fetchLiveRepos(
  username: string,
  signal: AbortSignal,
): Promise<LiveRepo[]> {
  const cacheKey = `gh-repos-${username}`
  const cached = parseRepos(readCache(cacheKey))
  if (cached) return cached
  const data = await fetchJson(REPOS_ENDPOINT(username), signal)
  const repos = parseRepos(data)
  if (!repos) throw new Error('Unexpected repos payload')
  writeCache(cacheKey, data)
  return repos
}

/** Contribution heatmap data; throws on failure (caller falls back). */
export async function fetchContributions(
  username: string,
  signal: AbortSignal,
): Promise<ContributionData> {
  const cacheKey = `gh-contrib-${username}`
  const cached = parseContributions(readCache(cacheKey))
  if (cached) return cached
  const data = await fetchJson(CONTRIBUTIONS_ENDPOINT(username), signal)
  const contributions = parseContributions(data)
  if (!contributions) throw new Error('Unexpected contributions payload')
  writeCache(cacheKey, data)
  return contributions
}

/** Snapshot repos from profile.ts, newest first — the offline fallback. */
export function fallbackRepos(): LiveRepo[] {
  return [...profile.github.repos]
    .sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 6)
    .map((repo) => ({
      name: repo.name,
      description: repo.desc,
      language: repo.language || 'Code',
      stars: repo.stars,
      forks: repo.forks,
      updatedAt: repo.updated,
      url: repo.url,
    }))
}

/** "2026-12-08" / ISO timestamp → "8 Dec 2026"; raw string when unparseable. */
export function formatRepoDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
