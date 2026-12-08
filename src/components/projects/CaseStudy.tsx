import { animate, m, useDragControls } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import type { ProjectItem, ProjectMetric } from '../../data/profile'
import { EASE } from '../../lib/motion'
import {
  architectureNodes,
  formatMetricValue,
  parseMetric,
  type ParsedMetric,
} from '../../lib/projectUtils'
import { getLenis } from '../../lib/scroll'
import { useUIStore } from '../../store/useUIStore'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { ProjectCover } from './ProjectCover'

interface CaseStudyProps {
  project: ProjectItem
  /** Position in the full project list (cover numeral). */
  index: number
  onClose: () => void
}

function CaseSection({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label}>
      <h4 className="hud-label flex items-center gap-3">
        {label}
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
      </h4>
      <div className="mt-4">{children}</div>
    </section>
  )
}

/** Metric value that counts up to its numeric part on mount. */
function AnimatedMetric({ metric, delay }: { metric: ProjectMetric; delay: number }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const parsed = parseMetric(metric.value)
  const [display, setDisplay] = useState<string>(() =>
    parsed.value === null || reducedMotion
      ? metric.value
      : formatMetricValue(parsed, 0),
  )

  useEffect(() => {
    if (parsed.value === null || reducedMotion) {
      setDisplay(metric.value)
      return
    }
    const target: ParsedMetric = parsed
    const controls = animate(0, target.value ?? 0, {
      duration: 1.4,
      delay,
      ease: EASE,
      onUpdate: (latest) => setDisplay(formatMetricValue(target, latest)),
      onComplete: () => setDisplay(metric.value),
    })
    return () => controls.stop()
  }, [metric.value, reducedMotion, delay])

  return (
    <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
      <p className="text-xl font-semibold text-accent2 md:text-2xl">{display}</p>
      <p className="mt-1 text-[10px] uppercase tracking-widest text-muted">{metric.label}</p>
    </div>
  )
}

/** Mini bar chart of the numeric metrics, normalized to the largest. */
function MetricChart({ metrics }: { metrics: ProjectMetric[] }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const numeric = metrics
    .map((metric) => ({ metric, parsed: parseMetric(metric.value) }))
    .filter((entry) => entry.parsed.value !== null)
  if (numeric.length === 0) return null
  const max = Math.max(...numeric.map((entry) => entry.parsed.value ?? 0), 0)

  return (
    <div className="mt-5 space-y-3" aria-label="Metric comparison chart">
      {numeric.map((entry, i) => {
        const ratio = max > 0 ? Math.max(0.05, (entry.parsed.value ?? 0) / max) : 0.05
        return (
          <div key={entry.metric.label} className="flex items-center gap-3">
            <span
              className="w-36 shrink-0 truncate text-right font-mono text-[10px] uppercase tracking-widest text-muted"
              title={entry.metric.label}
            >
              {entry.metric.label}
            </span>
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
              <m.span
                className="block h-full w-full origin-left rounded-full bg-gradient-to-r from-accent to-accent2"
                initial={reducedMotion ? false : { scaleX: 0 }}
                animate={{ scaleX: ratio }}
                transition={{
                  duration: 0.9,
                  delay: reducedMotion ? 0 : 0.25 + i * 0.12,
                  ease: EASE,
                }}
              />
            </span>
            <span className="w-24 shrink-0 text-xs font-semibold text-ink">
              {entry.metric.value}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Full-screen case study (spec §5.5): shared-element cover from the
 * card, Problem → Approach → Architecture → Results → Tech → Links.
 * Closes via Esc, the close button, backdrop click, or swipe-down on
 * the drag handle. Focus-trapped, scroll-locked, focus returned to
 * the card that opened it.
 */
export function CaseStudy({ project, index, onClose }: CaseStudyProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dragControls = useDragControls()
  const nodes = architectureNodes(project)
  const titleId = `case-study-title-${project.slug}`

  /* Scroll lock (same pattern as the mobile menu) + focus return. */
  useEffect(() => {
    const lenis = getLenis()
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      lenis?.start()
      document.body.style.overflow = ''
      document.getElementById(`project-open-${project.slug}`)?.focus()
    }
  }, [project.slug])

  /* Esc to close + Tab focus trap. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const startDrag = (event: PointerEvent<HTMLElement>) => {
    if (!reducedMotion) dragControls.start(event)
  }

  return (
    <div className="fixed inset-0 z-[80]" role="presentation">
      <m.div
        className="absolute inset-0 bg-bg/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        onClick={onClose}
        aria-hidden="true"
      />
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        drag={reducedMotion ? false : 'y'}
        dragControls={dragControls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.55 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 120 || info.velocity.y > 600) onClose()
        }}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="glass absolute inset-0 flex flex-col overflow-hidden bg-bg/95 md:inset-5 md:rounded-[28px] lg:mx-auto lg:max-w-[980px]"
      >
        {/* Drag handle (swipe-down to close on touch) */}
        <div
          className="relative z-10 flex shrink-0 cursor-grab touch-none justify-center pb-1 pt-3 active:cursor-grabbing"
          onPointerDown={startDrag}
          aria-hidden="true"
        >
          <span className="h-1.5 w-14 rounded-full bg-white/25" />
        </div>

        <div className="no-scrollbar flex-1 overflow-y-auto" data-lenis-prevent>
          <div className="relative">
            <m.div
              layoutId={reducedMotion ? undefined : `project-cover-${project.slug}`}
              className="relative h-[30svh] min-h-[210px] md:h-[36svh]"
            >
              <ProjectCover project={project} index={index} fill />
            </m.div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="glass absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full text-ink transition-colors duration-200 hover:border-accent/60 hover:text-accent"
            >
              <X size={19} aria-hidden="true" />
            </button>
            <div
              className="absolute inset-x-0 top-0 h-14 cursor-grab touch-none active:cursor-grabbing"
              onPointerDown={startDrag}
              aria-hidden="true"
            />
          </div>

          <div className="mx-auto w-full max-w-3xl space-y-10 px-5 pb-14 pt-7 md:px-8">
            <header>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-accent">
                {project.category} · Case study
              </p>
              <h3
                id={titleId}
                className="mt-2 font-display text-3xl uppercase leading-[0.95] tracking-tight text-ink md:text-5xl"
              >
                {project.title}
              </h3>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
                {project.desc}
              </p>
            </header>

            <CaseSection label="Problem">
              <p className="leading-relaxed text-ink/90">{project.problem}</p>
            </CaseSection>

            <CaseSection label="Approach">
              <p className="leading-relaxed text-ink/90">{project.approach}</p>
            </CaseSection>

            <CaseSection label="Architecture">
              <ArchitectureDiagram nodes={nodes} />
              <p className="mt-4 text-sm leading-relaxed text-muted">{project.architecture}</p>
            </CaseSection>

            <CaseSection label="Results">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {project.metrics.map((metric, i) => (
                  <AnimatedMetric key={metric.label} metric={metric} delay={i * 0.12} />
                ))}
              </div>
              <MetricChart metrics={project.metrics} />
              <ul className="mt-6 space-y-2.5">
                {project.results.map((result) => (
                  <li key={result} className="flex gap-2.5 text-ink/90">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    <span className="leading-relaxed">{result}</span>
                  </li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection label="Tech used">
              <ul className="flex flex-wrap gap-2" aria-label="Technologies used">
                {project.tags.map((tag) => (
                  <li
                    key={tag}
                    className="glass rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-widest text-ink/90"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </CaseSection>

            <CaseSection label="Links">
              <div className="flex flex-wrap gap-3">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-to-r from-accent to-accent2 px-6 py-3 text-sm font-semibold text-bg transition-[filter] duration-200 hover:brightness-110"
                >
                  View on GitHub
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                {project.demo ? (
                  <a
                    href={project.demo}
                    target="_blank"
                    rel="noreferrer"
                    className="glass inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:border-accent/50 hover:text-accent"
                  >
                    Live Demo
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </CaseSection>
          </div>
        </div>
      </m.div>
    </div>
  )
}
