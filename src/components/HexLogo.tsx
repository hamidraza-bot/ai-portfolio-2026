import { m } from 'framer-motion'
import { Network } from 'lucide-react'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

interface HexLogoProps {
  /** Pixel size of the hex. Default 72. */
  size?: number
  /** Slowly rotate the network icon inside (spec §5.9 hub). */
  spin?: boolean
  className?: string
}

/**
 * The site hex motif (from the Phase 2 preloader logo): a stroked
 * hexagon with a centre dot — or, with `spin`, a slowly rotating
 * network icon for the tech-stack hub.
 */
export function HexLogo({ size = 72, spin = false, className }: HexLogoProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const iconSize = Math.round(size * 0.42)
  return (
    <span
      className={cn('relative inline-grid place-items-center', className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-0 rounded-full bg-accent/15 blur-xl"
        aria-hidden="true"
      />
      <svg viewBox="0 0 100 100" width={size} height={size} className="relative" aria-hidden="true">
        <polygon
          points="50,4 90,27 90,73 50,96 10,73 10,27"
          fill="rgb(var(--accent-rgb) / 0.06)"
          stroke="rgb(var(--accent-rgb))"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {!spin ? <circle cx="50" cy="50" r="5" fill="rgb(var(--accent2-rgb))" /> : null}
      </svg>
      {spin ? (
        <m.span
          className="absolute grid place-items-center text-accent"
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        >
          <Network size={iconSize} aria-hidden="true" />
        </m.span>
      ) : null}
    </span>
  )
}
