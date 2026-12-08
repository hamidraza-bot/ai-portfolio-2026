/**
 * Tiny subsequence fuzzy scorer for the command palette (spec §3.7).
 * Pure and dependency-free so it can be unit-tested under Node.
 *
 * Scoring: every query character must appear in order (subsequence).
 * Consecutive matches and word-start matches score higher; exact and
 * prefix matches get a large bonus. Returns -1 when there is no match.
 */
export function fuzzyScore(query: string, text: string): number {
  const q = query.trim().toLowerCase()
  if (!q) return 0
  const t = text.toLowerCase()
  if (t === q) return 1000
  if (t.startsWith(q)) return 800 - t.length

  let score = 0
  let ti = 0
  let prevMatched = false
  for (let qi = 0; qi < q.length; qi++) {
    const ch = q[qi]
    let found = -1
    while (ti < t.length) {
      if (t[ti] === ch) {
        found = ti
        ti++
        break
      }
      ti++
    }
    if (found === -1) return -1
    score += 10
    if (prevMatched) score += 15 // consecutive run
    if (found === 0 || /[\s\-_/·.]/.test(t[found - 1])) score += 20 // word start
    prevMatched = true
    // A gap breaks the consecutive run for the next character.
    if (qi + 1 < q.length && t[ti] !== q[qi + 1]) prevMatched = false
  }
  // Prefer shorter haystacks when scores tie.
  return score - Math.floor(t.length / 8)
}

export interface Scored<T> {
  item: T
  score: number
}

/** Filter + rank items by fuzzy score against a text extractor. */
export function fuzzyFilter<T>(query: string, items: T[], textOf: (item: T) => string): T[] {
  if (!query.trim()) return items
  const scored: Scored<T>[] = []
  for (const item of items) {
    const score = fuzzyScore(query, textOf(item))
    if (score >= 0) scored.push({ item, score })
  }
  scored.sort((a, b) => b.score - a.score)
  return scored.map((s) => s.item)
}
