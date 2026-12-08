import { m } from 'framer-motion'
import { EASE } from '../lib/motion'
import { useUIStore } from '../store/useUIStore'

/**
 * Section transition light-bar (spec §3.6): a 1px accent sweep
 * (scaleX 0→1, 400ms) as the section enters, reversing on leave.
 * Static hairline under reduced motion.
 */
export function LightBar() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)

  if (reducedMotion) {
    return <div className="mb-6 h-px bg-line" aria-hidden="true" />
  }
  return (
    <m.div
      className="mb-6 h-px origin-left bg-gradient-to-r from-accent via-accent2 to-transparent"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ amount: 0.2 }}
      transition={{ duration: 0.4, ease: EASE }}
      aria-hidden="true"
    />
  )
}
