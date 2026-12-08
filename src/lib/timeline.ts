import type { EducationItem, ExperienceItem } from '../data/profile'

/**
 * Timeline merging for the Experience section (spec §5.8): work and
 * education entries interleaved newest-first. Pure + Node-testable.
 */

export type TimelineItem =
  | { kind: 'work'; sortKey: number; entry: ExperienceItem }
  | { kind: 'education'; sortKey: number; entry: EducationItem }

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
}

/**
 * Parse the start of a period string like "Nov 2026 – Present" or
 * "Aug 2022 – Aug 2024" into a sortable YYYYMM number. Returns 0 when
 * nothing parseable is found (entry sinks to the end, stably).
 */
export function parsePeriodStart(period: string): number {
  const yearMatch = period.match(/(\d{4})/)
  if (!yearMatch) return 0
  const year = Number(yearMatch[1])
  // First month name wins, so "Nov – Dec 2026" starts in November.
  const monthMatch = period.match(
    /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i,
  )
  const month = monthMatch ? (MONTHS[monthMatch[1].toLowerCase()] ?? 0) : 0
  return year * 100 + month
}

/** Merge experience + education into one newest-first timeline. */
export function buildTimeline(
  experience: ExperienceItem[],
  education: EducationItem[],
): TimelineItem[] {
  const items: TimelineItem[] = [
    ...experience.map(
      (entry): TimelineItem => ({ kind: 'work', sortKey: parsePeriodStart(entry.period), entry }),
    ),
    ...education.map(
      (entry): TimelineItem => ({
        kind: 'education',
        sortKey: parsePeriodStart(entry.period),
        entry,
      }),
    ),
  ]
  // Array.prototype.sort is stable: equal keys keep data order.
  return items.sort((a, b) => b.sortKey - a.sortKey)
}
