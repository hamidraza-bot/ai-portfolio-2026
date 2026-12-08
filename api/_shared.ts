/**
 * Shared helpers for the Vercel serverless functions (spec §6.1/§12).
 * Structural request/response types keep this dependency-free (no
 * @vercel/node import) while matching the runtime objects Vercel
 * passes to Node functions. No `any` anywhere.
 */

export interface ApiRequest {
  method?: string
  headers: Record<string, string | string[] | undefined>
  body?: unknown
  socket?: { remoteAddress?: string }
  [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array>
}

export interface ApiResponse {
  status: (code: number) => ApiResponse
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
}

export function sendJson(res: ApiResponse, code: number, body: unknown): void {
  res.status(code).json(body)
}

/** Best-effort client IP: first x-forwarded-for hop, else socket address. */
export function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  const first = Array.isArray(forwarded) ? forwarded[0] : forwarded
  if (first) {
    const ip = first.split(',')[0]?.trim()
    if (ip) return ip
  }
  return req.socket?.remoteAddress ?? 'unknown'
}

const MAX_BODY_BYTES = 16_384

/**
 * Read and JSON-parse the request body. Vercel pre-parses JSON bodies
 * into `req.body`; this also handles raw string bodies and unread
 * streams so the handlers behave identically everywhere.
 * Returns null on any parse/size failure.
 */
export async function readJsonBody(req: ApiRequest): Promise<unknown> {
  const body = req.body
  if (body !== undefined && body !== null) {
    if (typeof body === 'string') {
      try {
        return JSON.parse(body) as unknown
      } catch {
        return null
      }
    }
    return body
  }
  const iterator = req[Symbol.asyncIterator]
  if (!iterator) return null
  try {
    const chunks: Uint8Array[] = []
    let total = 0
    for await (const chunk of { [Symbol.asyncIterator]: iterator }) {
      total += chunk.byteLength
      if (total > MAX_BODY_BYTES) return null
      chunks.push(chunk)
    }
    const text = Buffer.concat(chunks).toString('utf8')
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

/** Sliding-window per-IP rate limiter (in-memory, per instance). */
export class IpRateLimiter {
  private readonly hits = new Map<string, number[]>()
  private readonly maxHits: number
  private readonly windowMs: number

  constructor(maxHits: number, windowMs: number) {
    this.maxHits = maxHits
    this.windowMs = windowMs
  }

  private prune(ip: string, now: number): number[] {
    const kept = (this.hits.get(ip) ?? []).filter((stamp) => now - stamp < this.windowMs)
    if (kept.length === 0) this.hits.delete(ip)
    else this.hits.set(ip, kept)
    return kept
  }

  /** Records a hit when allowed; returns false when the limit is hit. */
  tryAcquire(ip: string, now: number = Date.now()): boolean {
    const kept = this.prune(ip, now)
    if (kept.length >= this.maxHits) return false
    kept.push(now)
    this.hits.set(ip, kept)
    // Bound memory: drop stale IPs opportunistically.
    if (this.hits.size > 5000) {
      for (const key of this.hits.keys()) this.prune(key, now)
    }
    return true
  }

  /** Seconds until the next hit is allowed (0 when allowed now). */
  retryAfterSeconds(ip: string, now: number = Date.now()): number {
    const kept = this.prune(ip, now)
    if (kept.length < this.maxHits) return 0
    const oldest = kept[0] ?? now
    return Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000))
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** fetch with an abort timeout; resolves null on network failure/timeout. */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}
