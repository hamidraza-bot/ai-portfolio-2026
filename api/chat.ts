/**
 * POST /api/chat — "Ask My AI" backend (spec §6.1).
 *
 * Contract (Phase 6/7 client, src/lib/chatEngine.ts):
 *   request  { "message": string }            (1–500 chars)
 *   success  200 { "reply": string }
 *   no key   503 { "error": "offline" }       → client offline fallback
 *   invalid  400 { "error": "invalid_message" | "invalid_json" }
 *   limited  429 { "error": "rate_limited" }
 *   upstream 502 { "error": "upstream" }
 *   method   405 { "error": "method_not_allowed" }
 *
 * The system prompt is built ONLY from src/data/profile.ts. The API
 * key comes from env (LLM_API_KEY) and never reaches the client.
 */
import { profile, type Profile } from '../src/data/profile'
import {
  IpRateLimiter,
  fetchWithTimeout,
  getClientIp,
  isRecord,
  readJsonBody,
  sendJson,
  type ApiRequest,
  type ApiResponse,
} from './_shared'

export const CHAT_MAX_CHARS = 500
const RATE_LIMIT = new IpRateLimiter(10, 60_000)
const LLM_TIMEOUT_MS = 12_000

export type ChatValidation =
  | { ok: true; message: string }
  | { ok: false; error: 'invalid_message' }

export function validateChatMessage(body: unknown): ChatValidation {
  if (!isRecord(body)) return { ok: false, error: 'invalid_message' }
  const raw = body['message']
  if (typeof raw !== 'string') return { ok: false, error: 'invalid_message' }
  const message = raw.trim()
  if (message.length < 1 || message.length > CHAT_MAX_CHARS) {
    return { ok: false, error: 'invalid_message' }
  }
  return { ok: true, message }
}

/** Compact factual brief + behavior rules, composed from profile data only. */
export function buildSystemPrompt(p: Profile): string {
  const skills = p.skills.map((s) => `${s.name} (${s.level}/100)`).join(', ')
  const projects = p.projects
    .map((proj) => {
      const metrics = proj.metrics.map((m) => `${m.label}: ${m.value}`).join('; ')
      const links = [proj.demo ? `demo ${proj.demo}` : '', proj.github ? `github ${proj.github}` : '']
        .filter(Boolean)
        .join(', ')
      return `- ${proj.title} [${proj.category}] — ${proj.desc} Metrics: ${metrics}.${links ? ` Links: ${links}.` : ''}`
    })
    .join('\n')
  const services = p.services.map((s) => `- ${s.title} — ${s.price}`).join('\n')
  const experience = p.experience.map((e) => `- ${e.role}, ${e.org} (${e.period})`).join('\n')
  const education = p.education.map((e) => `- ${e.degree}, ${e.school} (${e.period})`).join('\n')
  const certifications = p.certifications.map((c) => `- ${c.name} (${c.issuer}${c.date ? `, ${c.date}` : ''})`).join('\n')

  return [
    `You are the portfolio assistant for ${p.name}, answering visitors on his portfolio website.`,
    `Answer ONLY questions about ${p.name}: skills, projects, services and pricing, experience, education, certifications, availability, location and contact details. Politely refuse anything else in one short sentence and steer back to those topics.`,
    'Use ONLY the facts below. Never invent clients, results, credentials, prices or dates. If a fact is not listed, say it is not on the portfolio.',
    'Honesty rule: "replies in under 60 seconds" is a design target of the lead-agent product, never a measured result — phrase it that way if it comes up.',
    'Keep answers concise (under 120 words), friendly and specific. Plain text only, no markdown tables.',
    '',
    `Name: ${p.name}. Roles: ${p.roles.join('; ')}.`,
    `Location: ${p.location} (${p.timezone}). Availability: ${p.availability}. Open to: ${p.openTo.join(', ')}. Upwork rate: ${p.upworkRate}.`,
    `Summary: ${p.summary}`,
    `Specialties: ${p.specialties.join('; ')}.`,
    `Skills: ${skills}. Full skill set (${p.allSkills.length}): ${p.allSkills.join(', ')}.`,
    `Tech stack: ${p.techStack.map((t) => t.name).join(', ')}.`,
    '',
    'Projects:',
    projects,
    '',
    'Services and starting prices:',
    services,
    p.servicesMeta,
    '',
    'Experience:',
    experience,
    '',
    'Education:',
    education,
    '',
    'Certifications:',
    certifications,
    '',
    `Contact: email ${p.email}; GitHub ${p.social.github}; LinkedIn ${p.social.linkedin}; Fiverr ${p.social.fiverr}; Upwork ${p.social.upwork}; Instagram ${p.social.instagram}.`,
    `GitHub: ${p.github.publicRepos} public repos, ${p.github.contributionsLastYear} contributions last year, achievements ${p.github.achievements.join(', ')}.`,
    `Currently — learning: ${p.now.learning}; building: ${p.now.building}; reading: ${p.now.reading}.`,
  ].join('\n')
}

interface LlmConfig {
  apiKey: string
  apiUrl: string
  model: string
}

function llmConfig(): LlmConfig | null {
  const apiKey = process.env['LLM_API_KEY']?.trim()
  if (!apiKey) return null
  return {
    apiKey,
    apiUrl: process.env['LLM_API_URL']?.trim() || 'https://api.openai.com/v1/chat/completions',
    model: process.env['LLM_MODEL']?.trim() || 'gpt-4o-mini',
  }
}

/** Extract choices[0].message.content from an OpenAI-compatible payload. */
export function extractReply(payload: unknown): string | null {
  if (!isRecord(payload)) return null
  const choices = payload['choices']
  if (!Array.isArray(choices) || choices.length === 0) return null
  const first: unknown = choices[0]
  if (!isRecord(first)) return null
  const message = first['message']
  if (!isRecord(message)) return null
  const content = message['content']
  return typeof content === 'string' && content.trim() ? content.trim() : null
}

async function callLlm(config: LlmConfig, message: string): Promise<string | null> {
  const response = await fetchWithTimeout(
    config.apiUrl,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0.4,
        max_tokens: 400,
        messages: [
          { role: 'system', content: buildSystemPrompt(profile) },
          { role: 'user', content: message },
        ],
      }),
    },
    LLM_TIMEOUT_MS,
  )
  if (!response || !response.ok) return null
  try {
    return extractReply((await response.json()) as unknown)
  } catch {
    return null
  }
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    sendJson(res, 405, { error: 'method_not_allowed' })
    return
  }

  const ip = getClientIp(req)
  if (!RATE_LIMIT.tryAcquire(ip)) {
    res.setHeader('Retry-After', String(RATE_LIMIT.retryAfterSeconds(ip)))
    sendJson(res, 429, { error: 'rate_limited' })
    return
  }

  const body = await readJsonBody(req)
  if (body === null) {
    sendJson(res, 400, { error: 'invalid_json' })
    return
  }

  const validation = validateChatMessage(body)
  if (!validation.ok) {
    sendJson(res, 400, { error: validation.error })
    return
  }

  const config = llmConfig()
  if (!config) {
    sendJson(res, 503, { error: 'offline' })
    return
  }

  const reply = await callLlm(config, validation.message)
  if (!reply) {
    sendJson(res, 502, { error: 'upstream' })
    return
  }
  sendJson(res, 200, { reply })
}
