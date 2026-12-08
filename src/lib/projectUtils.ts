import type { ProjectCategory, ProjectItem } from '../data/profile'

/** Filter state for the projects gallery: every category plus "All". */
export type ProjectFilter = 'All' | ProjectCategory

/** Unique categories present in the data, in first-appearance order. */
export function projectCategories(projects: ProjectItem[]): ProjectCategory[] {
  const seen: ProjectCategory[] = []
  for (const project of projects) {
    if (!seen.includes(project.category)) seen.push(project.category)
  }
  return seen
}

/** One-line impact for cards: the first sentence of the description. */
export function impactLine(desc: string): string {
  const dot = desc.indexOf('. ')
  return dot > 0 ? desc.slice(0, dot + 1) : desc
}

export interface ParsedMetric {
  /** Text before the number, e.g. "~$". */
  prefix: string
  /** Numeric value, or null when the metric is purely textual. */
  value: number | null
  /** Decimal places to preserve while animating. */
  decimals: number
  /** Text after the number, e.g. "/45" or " / conversation". */
  suffix: string
  /** Original metric string from the data file. */
  raw: string
}

/** Split a metric string like "~$0.06 / conversation" into animatable parts. */
export function parseMetric(raw: string): ParsedMetric {
  const match = raw.match(/^(.*?)([\d][\d,]*\.?\d*)(.*)$/)
  if (!match) return { prefix: '', value: null, decimals: 0, suffix: '', raw }
  const [, prefix, numeric, suffix] = match
  const value = Number.parseFloat(numeric.replace(/,/g, ''))
  const decimals = numeric.includes('.') ? numeric.split('.')[1].length : 0
  return {
    prefix,
    value: Number.isFinite(value) ? value : null,
    decimals,
    suffix,
    raw,
  }
}

/** Render a parsed metric at an intermediate animated value. */
export function formatMetricValue(parsed: ParsedMetric, current: number): string {
  const numeric =
    parsed.decimals > 0
      ? current.toFixed(parsed.decimals)
      : Math.round(current).toLocaleString('en-US')
  return `${parsed.prefix}${numeric}${parsed.suffix}`
}

const GENERIC_NODES = ['Input', 'Processing', 'AI Core', 'Output']

/**
 * Architecture flow nodes for the case-study diagram: split the data
 * file's architecture string on "→" when present (capped at 6 nodes),
 * otherwise derive a 4-node flow from the project's tags.
 */
export function architectureNodes(project: ProjectItem): string[] {
  const segments = project.architecture
    .split('→')
    .map((part) => part.trim().replace(/\.$/, ''))
    .filter((part) => part.length > 0)

  if (segments.length >= 2) {
    if (segments.length <= 6) return segments
    return [...segments.slice(0, 5), segments[segments.length - 1]]
  }

  const fromTags = project.tags.slice(0, 4)
  const nodes = [...fromTags]
  for (const generic of GENERIC_NODES) {
    if (nodes.length >= 4) break
    if (!nodes.includes(generic)) nodes.push(generic)
  }
  return nodes
}
