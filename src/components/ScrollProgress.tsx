import { m, useScroll, useSpring } from 'framer-motion'
import { useUIStore } from '../store/useUIStore'

/**
 * Scroll progress (spec §3.4): thin accent→lime gradient bar pinned to
 * the very bottom of the viewport, spring-smoothed (raw under reduced
 * motion). Transform-only (scaleX).
 */
export function ScrollProgress() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const { scrollYProgress } = useScroll()
  const spring = useSpring(scrollYProgress, { stiffness: 120, damping: 18, mass: 0.4 })

  return (
    <m.div
      className="fixed inset-x-0 bottom-0 z-[65] h-[3px] origin-left bg-gradient-to-r from-accent to-accent2"
      style={{ scaleX: reducedMotion ? scrollYProgress : spring }}
      aria-hidden="true"
    />
  )
}
