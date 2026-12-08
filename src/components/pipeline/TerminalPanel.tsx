import { m } from 'framer-motion'
import { EASE } from '../../lib/motion'
import { cn } from '../../lib/utils'

interface TerminalPanelProps {
  lines: string[]
  /** How many lines are revealed (0..lines.length). */
  visibleCount: number
  reducedMotion: boolean
}

/**
 * Terminal panel synced to pipeline scroll progress (spec §5.7).
 * All lines render from the start (stable height, no layout shift);
 * unrevealed lines stay invisible and aria-hidden. The most recent
 * line carries the blinking caret. aria-live is off — the panel is
 * decorative sync, and the node details carry the same information.
 */
export function TerminalPanel({ lines, visibleCount, reducedMotion }: TerminalPanelProps) {
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
        <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-muted">
          pipeline — live
        </span>
      </div>
      <div className="px-5 py-3.5 font-mono text-[11px] leading-5 sm:py-4 sm:text-sm sm:leading-7">
        {lines.map((line, index) => {
          const visible = index < visibleCount
          const isActive = visible && index === visibleCount - 1
          const isCommand = index === 0
          return (
            <m.p
              key={line}
              aria-hidden={!visible}
              initial={false}
              animate={{
                opacity: visible ? 1 : 0,
                y: visible || reducedMotion ? 0 : 6,
              }}
              transition={{ duration: reducedMotion ? 0 : 0.35, ease: EASE }}
              className={cn(isCommand ? 'text-ink' : 'text-accent')}
            >
              {line}
              {isActive ? (
                <span
                  className={cn(
                    'ml-1.5 inline-block h-[1em] w-[7px] translate-y-[2px] bg-accent2',
                    !reducedMotion && 'caret-blink',
                  )}
                  aria-hidden="true"
                />
              ) : null}
            </m.p>
          )
        })}
      </div>
    </div>
  )
}
