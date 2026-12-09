import { m } from 'framer-motion'
import { EASE } from '../lib/motion'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'
import type { HeroHeadingLine } from '../data/profile'

interface HeadingProps {
  lines: HeroHeadingLine[]
  id?: string
  className?: string
  /** Fluid display size; defaults to the section-title scale. */
  sizeClass?: string
}

/**
 * Clip-reveal display heading (spec §5.1): each line sits in an
 * overflow-hidden wrapper and rises y:"110%" → 0, delay 0.4 + i*0.14, 0.7s.
 * The wrapper (not the translated line) carries whileInView: observing the
 * translated child never reaches the intersection threshold because the
 * wrapper clips it, which left headings permanently hidden (QA 2026-12-08).
 * Reduced motion renders the final state statically.
 */
export function Heading({
  lines,
  id,
  className,
  sizeClass = 'text-[clamp(2.2rem,6vw,4.5rem)]',
}: HeadingProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)

  return (
    <h2
      id={id}
      className={cn(
        'font-display uppercase leading-[0.88] tracking-tight text-ink',
        sizeClass,
        className,
      )}
    >
      {lines.map((line, i) => (
        <m.span
          key={`${line.text}-${i}`}
          className="block overflow-hidden pb-[0.08em]"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
        >
          {reducedMotion ? (
            <span className={cn('block', line.gradient && 'text-gradient')}>{line.text}</span>
          ) : (
            <m.span
              className={cn('block', line.gradient && 'text-gradient')}
              variants={{
                hidden: { y: '110%' },
                show: {
                  y: '0%',
                  transition: { duration: 0.7, delay: 0.4 + i * 0.14, ease: EASE },
                },
              }}
            >
              {line.text}
            </m.span>
          )}
        </m.span>
      ))}
    </h2>
  )
}
