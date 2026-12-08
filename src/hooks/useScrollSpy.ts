import { useEffect } from 'react'
import { sectionIds } from '../data/profile'
import { useUIStore } from '../store/useUIStore'

/**
 * Scroll-spy: publishes the section crossing the viewport centre band
 * to the UI store (drives the nav pill and, in Phase 2, the HUD counter).
 */
export function useScrollSpy(): void {
  const setActiveSection = useUIStore((s) => s.setActiveSection)

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [setActiveSection])
}
