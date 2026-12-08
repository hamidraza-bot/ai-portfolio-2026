/**
 * POST /api/contact — contact form backend (spec §5.10/§12).
 *
 * Contract (Phase 7 client, src/sections/Contact.tsx): the client
 * sends { name, email, message } and treats any 2xx as success,
 * anything else as the honest error state (mailto fallback).
 *   success      200 { "ok": true }   (also for honeypot hits)
 *   invalid      400 { "error": "invalid", "fields": { ... } }
 *   limited      429 { "error": "rate_limited" }
 *   unconfigured 503 { "error": "not_configured" }
 *   send failure 502 { "error": "send_failed" }
 *   method       405 { "error": "method_not_allowed" }
 *
 * Delivery: Resend when RESEND_API_KEY (+ CONTACT_TO_EMAIL) is set,
 * else Web3Forms when WEB3FORMS_KEY is set. Keys live in env only.
 */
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

const RATE_LIMIT = new IpRateLimiter(5, 60_000)
const SEND_TIMEOUT_MS = 7_000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const NAME_MAX = 120
export const MESSAGE_MIN = 10
export const MESSAGE_MAX = 2000

export interface ContactPayload {
  name: string
  email: string
  message: string
}

export type ContactValidation =
  | { ok: true; values: ContactPayload }
  | { ok: false; fields: Partial<Record<'name' | 'email' | 'message', string>> }

/** Mirrors src/lib/contactForm.ts rules (required, email pattern, 10–2000 chars). */
export function validateContactPayload(body: unknown): ContactValidation {
  const fields: Partial<Record<'name' | 'email' | 'message', string>> = {}
  if (!isRecord(body)) {
    return { ok: false, fields: { name: 'required', email: 'required', message: 'required' } }
  }
  const name = typeof body['name'] === 'string' ? body['name'].trim() : ''
  const email = typeof body['email'] === 'string' ? body['email'].trim() : ''
  const message = typeof body['message'] === 'string' ? body['message'].trim() : ''

  if (!name) fields.name = 'required'
  else if (name.length > NAME_MAX) fields.name = 'too_long'

  if (!email) fields.email = 'required'
  else if (!EMAIL_PATTERN.test(email)) fields.email = 'invalid'

  if (!message) fields.message = 'required'
  else if (message.length < MESSAGE_MIN) fields.message = 'too_short'
  else if (message.length > MESSAGE_MAX) fields.message = 'too_long'

  if (Object.keys(fields).length > 0) return { ok: false, fields }
  return { ok: true, values: { name, email, message } }
}

/** Honeypot: the hidden `company` field is filled only by bots. */
export function isHoneypotHit(body: unknown): boolean {
  if (!isRecord(body)) return false
  const company = body['company']
  return typeof company === 'string' && company.trim().length > 0
}

async function sendViaResend(values: ContactPayload, apiKey: string): Promise<boolean> {
  const to = process.env['CONTACT_TO_EMAIL']?.trim()
  if (!to) return false
  const from = process.env['CONTACT_FROM_EMAIL']?.trim() || 'onboarding@resend.dev'
  const response = await fetchWithTimeout(
    'https://api.resend.com/emails',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: values.email,
        subject: `Portfolio contact — ${values.name}`,
        text: `Name: ${values.name}\nEmail: ${values.email}\n\n${values.message}`,
      }),
    },
    SEND_TIMEOUT_MS,
  )
  return Boolean(response?.ok)
}

async function sendViaWeb3Forms(values: ContactPayload, accessKey: string): Promise<boolean> {
  const response = await fetchWithTimeout(
    'https://api.web3forms.com/submit',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        name: values.name,
        email: values.email,
        message: values.message,
        subject: `Portfolio contact — ${values.name}`,
        from_name: 'Portfolio contact form',
      }),
    },
    SEND_TIMEOUT_MS,
  )
  return Boolean(response?.ok)
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    sendJson(res, 405, { error: 'method_not_allowed' })
    return
  }

  const body = await readJsonBody(req)
  if (body === null) {
    sendJson(res, 400, { error: 'invalid_json' })
    return
  }

  // Bots that fill the honeypot get a fake success and no email is sent.
  if (isHoneypotHit(body)) {
    sendJson(res, 200, { ok: true })
    return
  }

  const ip = getClientIp(req)
  if (!RATE_LIMIT.tryAcquire(ip)) {
    res.setHeader('Retry-After', String(RATE_LIMIT.retryAfterSeconds(ip)))
    sendJson(res, 429, { error: 'rate_limited' })
    return
  }

  const validation = validateContactPayload(body)
  if (!validation.ok) {
    sendJson(res, 400, { error: 'invalid', fields: validation.fields })
    return
  }

  const resendKey = process.env['RESEND_API_KEY']?.trim()
  const web3formsKey = process.env['WEB3FORMS_KEY']?.trim()
  if (!resendKey && !web3formsKey) {
    sendJson(res, 503, { error: 'not_configured' })
    return
  }

  const sent = resendKey
    ? await sendViaResend(validation.values, resendKey)
    : await sendViaWeb3Forms(validation.values, web3formsKey ?? '')
  if (!sent) {
    sendJson(res, 502, { error: 'send_failed' })
    return
  }
  sendJson(res, 200, { ok: true })
}
