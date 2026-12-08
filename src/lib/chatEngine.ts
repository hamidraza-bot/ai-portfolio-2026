import type { Profile, ProjectItem } from '../data/profile'

/**
 * Offline answer engine for the "Ask My AI" playground tab (spec §6.1).
 *
 * Answers are composed at runtime ONLY from profile.ts fields — the
 * engine never invents facts. Intent matching is keyword-scored; any
 * question outside the portfolio topics gets a polite refusal that
 * steers back to what the assistant can answer. When the Phase 8
 * `/api/chat` endpoint exists, `fetchChatAnswer` prefers it and this
 * engine becomes the graceful offline fallback.
 */

export type ChatIntent =
  | 'greeting'
  | 'about'
  | 'skills'
  | 'projects'
  | 'project'
  | 'services'
  | 'experience'
  | 'education'
  | 'certifications'
  | 'availability'
  | 'contact'
  | 'location'
  | 'tech'
  | 'github'
  | 'now'
  | 'refusal'

export interface OfflineAnswer {
  text: string
  intent: ChatIntent
}

/** Lowercase, strip punctuation, collapse whitespace. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokensOf(normalized: string): Set<string> {
  return new Set(normalized.split(' ').filter(Boolean))
}

/** Phrase match on word boundaries ("about you" must not match "about your"). */
function phraseIn(normalized: string, phrase: string): boolean {
  return ` ${normalized} `.includes(` ${phrase} `)
}

/** True when any keyword (word or phrase) appears in the normalized text. */
function hasAny(normalized: string, tokens: Set<string>, keywords: string[]): boolean {
  return keywords.some((keyword) =>
    keyword.includes(' ') ? phraseIn(normalized, keyword) : tokens.has(keyword),
  )
}

function scoreOf(normalized: string, tokens: Set<string>, keywords: string[]): number {
  return keywords.reduce(
    (sum, keyword) =>
      sum + (keyword.includes(' ') ? (phraseIn(normalized, keyword) ? 2 : 0) : tokens.has(keyword) ? 1 : 0),
    0,
  )
}

const INTENT_KEYWORDS: { intent: ChatIntent; keywords: string[] }[] = [
  { intent: 'greeting', keywords: ['hi', 'hello', 'hey', 'salam', 'assalam', 'aoa', 'good morning', 'good evening'] },
  { intent: 'about', keywords: ['who', 'about you', 'about yourself', 'tell me about', 'introduce', 'yourself', 'bio', 'background', 'summary'] },
  { intent: 'skills', keywords: ['skill', 'skills', 'expertise', 'capable', 'capabilities', 'good at', 'know', 'proficient', 'specialize', 'specialise'] },
  { intent: 'projects', keywords: ['project', 'projects', 'built', 'build', 'portfolio', 'work', 'products', 'showcase', 'demos', 'apps'] },
  { intent: 'services', keywords: ['service', 'services', 'offer', 'price', 'pricing', 'cost', 'charge', 'package', 'packages', 'rates', 'fee', 'fees', 'gig', 'gigs'] },
  { intent: 'experience', keywords: ['experience', 'your experience', 'job', 'jobs', 'intern', 'internship', 'career', 'worked', 'working', 'employ', 'role', 'roles'] },
  { intent: 'education', keywords: ['education', 'study', 'studying', 'student', 'university', 'college', 'degree', 'school', 'graduate', 'bs', 'cs'] },
  { intent: 'certifications', keywords: ['certification', 'certifications', 'certificate', 'certificates', 'certified', 'course', 'courses', 'credential', 'credentials'] },
  { intent: 'availability', keywords: ['available', 'availability', 'freelance', 'hire', 'hiring', 'open to', 'take on', 'start', 'when can'] },
  { intent: 'contact', keywords: ['contact', 'email', 'reach', 'message', 'talk', 'connect', 'linkedin', 'fiverr', 'upwork', 'instagram'] },
  { intent: 'location', keywords: ['location', 'where', 'based', 'live', 'city', 'country', 'timezone', 'time zone', 'remote'] },
  { intent: 'tech', keywords: ['tech', 'stack', 'tools', 'technologies', 'technology', 'frameworks', 'languages', 'software'] },
  { intent: 'github', keywords: ['github', 'repos', 'repositories', 'repository', 'contributions', 'open source', 'pinned'] },
  { intent: 'now', keywords: ['currently', 'learning', 'building now', 'reading', 'now', 'these days', 'focus'] },
]

/** Distinctive match terms for a project (slug parts + longer title/tag words). */
function projectTerms(project: ProjectItem): string[] {
  const generic = new Set(['ai', 'the', 'and', 'with', 'style', 'agent', 'system'])
  const fromSlug = project.slug.split('-').filter((part) => part.length >= 3 && !generic.has(part))
  const fromTitle = normalize(project.title)
    .split(' ')
    .filter((word) => word.length >= 5 && !generic.has(word))
  const fromTags = project.tags.flatMap((tag) =>
    normalize(tag)
      .split(' ')
      .filter((word) => word.length >= 4),
  )
  return Array.from(new Set([...fromSlug, ...fromTitle, ...fromTags]))
}

function matchProject(normalized: string, tokens: Set<string>, profile: Profile): ProjectItem | null {
  let best: ProjectItem | null = null
  let bestScore = 0
  for (const project of profile.projects) {
    const score = scoreOf(normalized, tokens, projectTerms(project))
    if (score > bestScore) {
      bestScore = score
      best = project
    }
  }
  // Require a distinctive hit so generic "agent" chatter stays a list answer.
  return bestScore >= 2 ? best : null
}

function matchSkill(normalized: string, tokens: Set<string>, profile: Profile) {
  for (const skill of profile.skills) {
    const name = normalize(skill.name)
    const parts = name.split(' ').filter((part) => part.length >= 3)
    if (normalized.includes(name) || parts.some((part) => tokens.has(part))) {
      return skill
    }
  }
  return null
}

function projectAnswer(project: ProjectItem): string {
  const metrics = project.metrics.map((metric) => `${metric.label}: ${metric.value}`).join(' · ')
  const links = [
    project.github ? `GitHub: ${project.github}` : '',
    project.demo ? `Live demo: ${project.demo}` : '',
  ]
    .filter(Boolean)
    .join('\n')
  return `${project.title} (${project.category})\n${project.desc}\n${metrics}${links ? `\n${links}` : ''}\nOpen its card in the Projects section for the full case study.`
}

function buildAnswer(intent: ChatIntent, profile: Profile, normalized: string, tokens: Set<string>): string {
  switch (intent) {
    case 'greeting':
      return `Hi! I can answer questions about ${profile.name}'s skills, projects, services, experience and availability. Try asking about pricing or the latest project.`
    case 'about':
      return `${profile.summary}\nRoles: ${profile.roles.join(' · ')}.\nBased in ${profile.location} (${profile.timezone}).`
    case 'skills': {
      const specific = matchSkill(normalized, tokens, profile)
      if (specific) {
        return `${specific.name} — ${specific.blurb} (self-rated ${specific.level}/100). It is one of ${profile.skills.length} featured capabilities; the full ${profile.allSkills.length}-skill list is in the Skills section.`
      }
      const top = [...profile.skills]
        .sort((a, b) => b.level - a.level)
        .slice(0, 6)
        .map((skill) => `• ${skill.name} (${skill.level}/100)`)
        .join('\n')
      return `Top capabilities:\n${top}\nPlus ${profile.skills.length - 6} more featured skills and a ${profile.allSkills.length}-skill LinkedIn set — all listed in the Skills section.`
    }
    case 'projects': {
      const list = profile.projects
        .map((project) => `• ${project.title} (${project.category}) — ${project.metrics[0]?.label ?? ''}: ${project.metrics[0]?.value ?? ''}`)
        .join('\n')
      return `${profile.projects.length} projects on this page:\n${list}\nAsk about any one by name for details, or open its case study in the Projects section.`
    }
    case 'services': {
      const list = profile.services.map((service) => `• ${service.title} — ${service.price}`).join('\n')
      return `Services and starting prices:\n${list}\n${profile.servicesMeta}. Ask about a specific service for what is included.`
    }
    case 'experience': {
      const list = profile.experience.map((item) => `• ${item.role} — ${item.org} (${item.period})`).join('\n')
      return `Experience:\n${list}`
    }
    case 'education': {
      const list = profile.education
        .map((edu) => `• ${edu.degree}, ${edu.school} (${edu.period}) — ${edu.note}`)
        .join('\n')
      return `Education:\n${list}`
    }
    case 'certifications': {
      const list = profile.certifications
        .map((cert) => `• ${cert.name} — ${cert.issuer}${cert.date ? ` (${cert.date})` : ''}`)
        .join('\n')
      return `Certifications (${profile.certifications.length}):\n${list}`
    }
    case 'availability':
      return `${profile.availability}. Open to: ${profile.openTo.join(', ')} roles, plus freelance projects (Upwork ${profile.upworkRate}). Remote-friendly from ${profile.location}.`
    case 'contact':
      return `Fastest routes:\n• Email: ${profile.email}\n• Fiverr: ${profile.social.fiverr}\n• Upwork: ${profile.social.upwork} (${profile.upworkRate})\n• LinkedIn: ${profile.social.linkedin}\n• GitHub: ${profile.social.github}`
    case 'location':
      return `Based in ${profile.location} — timezone ${profile.timezone}. Works remotely with clients worldwide; in-person meetings possible in Sahiwal.`
    case 'tech': {
      const list = profile.techStack.map((tech) => tech.name).join(', ')
      return `Core stack (${profile.techStack.length} tools): ${list}.`
    }
    case 'github':
      return `GitHub @${profile.githubUsername}: ${profile.github.publicRepos} public repos, ${profile.github.contributionsLastYear} contributions in the last year, ${profile.github.pinned.length} pinned projects. Achievements: ${profile.github.achievements.join(', ')}. Live repo cards and the contribution heatmap are in the Projects section.`
    case 'now':
      return `Right now — learning: ${profile.now.learning}; building: ${profile.now.building}; reading: ${profile.now.reading}.`
    case 'project':
    case 'refusal':
    default:
      return `I can only answer questions about ${profile.name}'s portfolio — skills, projects, services and pricing, experience, education, certifications, availability and contact details. Try asking about a project or a price.`
  }
}

/**
 * Answer a question from profile data only. Pure and synchronous so it
 * can be unit-tested under Node and used as the instant fallback.
 */
export function answerOffline(question: string, profile: Profile): OfflineAnswer {
  const normalized = normalize(question)
  const tokens = tokensOf(normalized)
  if (!normalized) {
    return { text: buildAnswer('refusal', profile, normalized, tokens), intent: 'refusal' }
  }

  const project = matchProject(normalized, tokens, profile)
  if (project && hasAny(normalized, tokens, ['tell', 'about', 'what', 'show', 'explain', 'details', 'project', 'demo', 'link', 'github', 'how', 'work', 'works'])) {
    return { text: projectAnswer(project), intent: 'project' }
  }

  let bestIntent: ChatIntent = 'refusal'
  let bestScore = 0
  for (const { intent, keywords } of INTENT_KEYWORDS) {
    const score = scoreOf(normalized, tokens, keywords)
    if (score > bestScore) {
      bestScore = score
      bestIntent = intent
    }
  }

  // A named skill ("how good are you at n8n?") is a skills question
  // even when no generic skills keyword scored.
  if (bestScore <= 1 && matchSkill(normalized, tokens, profile)) {
    return { text: buildAnswer('skills', profile, normalized, tokens), intent: 'skills' }
  }

  if (bestIntent === 'refusal' && project) {
    return { text: projectAnswer(project), intent: 'project' }
  }
  return { text: buildAnswer(bestIntent, profile, normalized, tokens), intent: bestIntent }
}

/**
 * Try the live `/api/chat` endpoint (Phase 8). Returns the reply text,
 * or null on ANY failure (404, network, timeout, malformed payload) so
 * the caller can fall back to the offline engine. Never throws.
 */
export async function fetchChatAnswer(message: string, timeoutMs = 15000): Promise<string | null> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: controller.signal,
    })
    if (!response.ok) return null
    const data: unknown = await response.json()
    if (typeof data === 'object' && data !== null) {
      const record = data as Record<string, unknown>
      for (const key of ['reply', 'answer', 'text']) {
        const value = record[key]
        if (typeof value === 'string' && value.trim()) return value.trim()
      }
    }
    return null
  } catch {
    return null
  } finally {
    window.clearTimeout(timer)
  }
}

/** Sliding-window client-side rate limiter (spec §6.1). */
export class RateLimiter {
  private stamps: number[] = []
  private readonly maxSends: number
  private readonly windowMs: number

  constructor(maxSends = 8, windowMs = 60_000) {
    this.maxSends = maxSends
    this.windowMs = windowMs
  }

  private prune(now: number): void {
    this.stamps = this.stamps.filter((stamp) => now - stamp < this.windowMs)
  }

  /** Records a send when allowed; returns false when the limit is hit. */
  tryAcquire(now: number = Date.now()): boolean {
    this.prune(now)
    if (this.stamps.length >= this.maxSends) return false
    this.stamps.push(now)
    return true
  }

  /** Seconds until the next send is allowed (0 when allowed now). */
  retryAfterSeconds(now: number = Date.now()): number {
    this.prune(now)
    if (this.stamps.length < this.maxSends) return 0
    const oldest = this.stamps[0] ?? now
    return Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000))
  }
}
