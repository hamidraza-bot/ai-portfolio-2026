import type Lenis from 'lenis'

/**
 * Module-level holder for the single Lenis instance (created in useLenis).
 * scrollToSection uses it when present, else falls back to native scrolling.
 */
let lenisInstance: Lenis | null = null

export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance
}

export function getLenis(): Lenis | null {
  return lenisInstance
}

const NAV_OFFSET = -96

/** Smooth-scroll to a section id (without the leading #), offset for the nav. */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (!target) return
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, { offset: NAV_OFFSET, duration: 1.2 })
    return
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const top = target.getBoundingClientRect().top + window.scrollY + NAV_OFFSET
  window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' })
}

/** Smooth-scroll back to the top of the page. */
export function scrollToTop(): void {
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.2 })
    return
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}
