import { m } from 'framer-motion'
import type { ReactNode } from 'react'
import { fadeUp, VIEWPORT_ONCE } from '../lib/motion'

interface RevealProps {
  children: ReactNode
  /** Stagger index — delay = index * 0.12s (spec §7). */
  index?: number
  className?: string
  /** When false, holds the hidden state (e.g. hero waiting for the preloader). */
  start?: boolean
}

/** fadeUp scroll-reveal wrapper: {opacity:0,y:32} → visible, once, amount 0.3. */
export function Reveal({ children, index = 0, className, start = true }: RevealProps) {
  if (!start) {
    return (
      <m.div className={className} variants={fadeUp(index)} initial="hidden" animate="hidden">
        {children}
      </m.div>
    )
  }
  return (
    <m.div
      className={className}
      variants={fadeUp(index)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      {children}
    </m.div>
  )
}
