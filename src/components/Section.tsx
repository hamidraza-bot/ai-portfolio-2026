import type { ReactNode } from 'react'
import { cn } from '../lib/utils'
import { Heading } from './Heading'
import { LightBar } from './LightBar'
import type { HeroHeadingLine } from '../data/profile'

interface SectionProps {
  id: string
  /** Two-digit HUD index, e.g. "03". */
  index: string
  /** Mono HUD label, e.g. "SKILLS". */
  label: string
  title?: HeroHeadingLine[]
  intro?: string
  children: ReactNode
  className?: string
  /** Section light-bar sweep at the top (default on, Phase 2). */
  lightBar?: boolean
}

/**
 * Section shell: mono HUD header ("03 · SKILLS" + hairline), optional
 * clip-reveal title, then content on the 1280px rail.
 */
export function Section({
  id,
  index,
  label,
  title,
  intro,
  children,
  className,
  lightBar = true,
}: SectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cn('relative scroll-mt-24 md:scroll-mt-28', className)}>
      <div className="mx-auto w-full max-w-rail px-5 py-20 sm:px-8 md:px-12 md:py-28">
        {lightBar ? <LightBar /> : null}
        <div className="flex items-center gap-4" aria-hidden="true">
          <span className="font-mono text-xs font-bold tracking-[0.22em] text-accent">{index}</span>
          <span className="hud-label">{label}</span>
          <span className="h-px flex-1 bg-line" />
        </div>
        {title ? (
          <Heading lines={title} id={headingId} className="mt-8" />
        ) : (
          <h2 id={headingId} className="sr-only">
            {label}
          </h2>
        )}
        {intro ? <p className="mt-5 max-w-2xl text-base text-muted md:text-lg">{intro}</p> : null}
        <div className="mt-10 md:mt-12">{children}</div>
      </div>
    </section>
  )
}
