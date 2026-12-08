import {
  m,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { profile, type PipelineStep } from '../../data/profile'
import { iconFor } from '../../lib/icons'
import { SPRING } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { TerminalPanel } from './TerminalPanel'

/**
 * Pinned pipeline scroll story (spec §5.7). A tall track drives a
 * sticky viewport: the dashed SVG path draws with scroll progress, a
 * lime pulse travels along it, nodes activate at thresholds, and the
 * terminal prints in sync. Desktop runs horizontally; below 768px
 * the path turns vertical. Motion is transform/opacity only.
 */

const NODE_THRESHOLDS = [0.02, 0.24, 0.46, 0.68, 0.9]

interface StagePoint {
  x: number
  y: number
}

const DESKTOP = {
  width: 1000,
  height: 500,
  points: [
    { x: 90, y: 270 },
    { x: 290, y: 170 },
    { x: 500, y: 270 },
    { x: 710, y: 170 },
    { x: 910, y: 270 },
  ] as StagePoint[],
  path: 'M 90 270 C 170 270, 210 170, 290 170 C 370 170, 420 270, 500 270 C 580 270, 630 170, 710 170 C 790 170, 830 270, 910 270',
}

const MOBILE = {
  width: 400,
  height: 560,
  points: [
    { x: 56, y: 64 },
    { x: 72, y: 172 },
    { x: 56, y: 280 },
    { x: 72, y: 388 },
    { x: 56, y: 496 },
  ] as StagePoint[],
  path: 'M 56 64 C 56 120, 72 116, 72 172 C 72 228, 56 224, 56 280 C 56 336, 72 332, 72 388 C 72 444, 56 440, 56 496',
}

function NodeCard({
  step,
  active,
  align,
}: {
  step: PipelineStep
  active: boolean
  align: 'above' | 'below' | 'right'
}) {
  const Icon = iconFor(step.icon)
  const compact = align === 'right'
  return (
    <div
      className={cn(
        'flex',
        compact ? 'flex-row items-start gap-2.5 text-left' : 'flex-col items-center text-center',
        align === 'above' && 'flex-col-reverse',
      )}
    >
      <m.span
        animate={{ scale: active ? 1 : 0.88 }}
        transition={{ type: 'spring', ...SPRING }}
        className={cn(
          'grid shrink-0 place-items-center rounded-full border-2 backdrop-blur-md transition-colors duration-300',
          compact ? 'h-9 w-9' : 'h-14 w-14',
          active
            ? 'border-accent bg-accent/15 text-accent shadow-[0_0_28px_rgb(var(--accent-rgb)/0.45)]'
            : 'border-line bg-bg2/80 text-muted',
        )}
        aria-hidden="true"
      >
        <Icon size={compact ? 17 : 24} />
      </m.span>
      <div className={cn(compact ? 'pt-0.5' : align === 'above' ? 'mb-3' : 'mt-3')}>
        <p
          className={cn(
            'text-sm font-semibold transition-colors duration-300',
            active ? 'text-ink' : 'text-muted',
          )}
        >
          {step.label}
          {compact ? (
            <span className="ml-2 font-mono text-[10px] font-normal uppercase tracking-widest text-accent">
              {step.sub}
            </span>
          ) : null}
        </p>
        {!compact ? (
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-accent">{step.sub}</p>
        ) : null}
        <m.p
          initial={false}
          animate={{ opacity: active ? 1 : 0.35, y: active ? 0 : 4 }}
          transition={{ duration: 0.4 }}
          className={cn(
            'mt-1.5 text-xs leading-relaxed text-muted',
            compact ? 'line-clamp-2 max-w-[230px] text-[11px] leading-snug' : 'mx-auto max-w-[200px]',
          )}
        >
          {step.detail}
        </m.p>
      </div>
    </div>
  )
}

function useStageSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

export function PipelineStory() {
  const trackRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  )
  const [activeCount, setActiveCount] = useState(0)
  const [commandVisible, setCommandVisible] = useState(false)
  const stageSize = useStageSize(stageRef)

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  })
  const progress: MotionValue<number> = useSpring(scrollYProgress, SPRING)

  useMotionValueEvent(progress, 'change', (value) => {
    const count = NODE_THRESHOLDS.filter((threshold) => value >= threshold).length
    setActiveCount((prev) => (prev === count ? prev : count))
    setCommandVisible(value >= 0.02)
  })

  const stage = isDesktop ? DESKTOP : MOBILE

  const pointAt = (value: number): StagePoint => {
    const path = pathRef.current
    if (!path) return stage.points[0]
    const length = path.getTotalLength()
    const point = path.getPointAtLength(Math.min(1, Math.max(0, value)) * length)
    return { x: point.x, y: point.y }
  }

  const pulseX = useTransform(progress, (value) => {
    const point = pointAt(value)
    return (point.x / stage.width) * stageSize.width - 6
  })
  const pulseY = useTransform(progress, (value) => {
    const point = pointAt(value)
    return (point.y / stage.height) * stageSize.height - 6
  })
  const percentText = useTransform(progress, (value) => `${Math.round(value * 100)}%`)

  const visibleLines = (commandVisible ? 1 : 0) + activeCount
  const activeStep = profile.pipeline[Math.max(0, activeCount - 1)]

  return (
    <div ref={trackRef} className="relative h-[320vh] md:h-[300vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-4 py-10 md:gap-7 md:py-14">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-hidden="true">
          <span className="hud-label">Pipeline</span>
          <m.span className="font-mono text-sm font-bold text-accent">{percentText}</m.span>
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {activeCount === 0 ? 'Scroll to run' : `${activeStep?.label ?? ''} · ${activeStep?.sub ?? ''}`}
          </span>
          <span className="ml-auto hidden font-mono text-[11px] uppercase tracking-widest text-muted sm:block">
            Keep scrolling ↓
          </span>
        </div>

        <div ref={stageRef} className="relative h-[44svh] min-h-[300px] md:h-[500px] md:min-h-0">
          <svg
            viewBox={`0 0 ${stage.width} ${stage.height}`}
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pipeline-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" style={{ stopColor: 'rgb(var(--accent-rgb))' }} />
                <stop offset="100%" style={{ stopColor: 'rgb(var(--accent2-rgb))' }} />
              </linearGradient>
            </defs>
            <path
              d={stage.path}
              fill="none"
              stroke="rgb(var(--accent-rgb) / 0.22)"
              strokeWidth={2}
              strokeDasharray="6 8"
              vectorEffect="non-scaling-stroke"
            />
            <m.path
              ref={pathRef}
              d={stage.path}
              fill="none"
              stroke="url(#pipeline-gradient)"
              strokeWidth={3}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: progress }}
            />
          </svg>

          {/* Travelling pulse */}
          <m.span
            aria-hidden="true"
            className="absolute left-0 top-0 h-3 w-3 rounded-full bg-accent2 shadow-[0_0_18px_rgb(var(--accent2-rgb)/0.9)]"
            style={{ x: pulseX, y: pulseY }}
          />

          {profile.pipeline.map((step, index) => {
            const point = stage.points[index]
            if (!point) return null
            const active = index < activeCount
            if (isDesktop) {
              const above = point.y < 200
              return (
                <m.div
                  key={step.label}
                  className="absolute w-[210px]"
                  style={{
                    left: `${(point.x / stage.width) * 100}%`,
                    top: `${(point.y / stage.height) * 100}%`,
                    x: '-50%',
                    y: above ? '-100%' : '0%',
                  }}
                >
                  <NodeCard step={step} active={active} align={above ? 'above' : 'below'} />
                </m.div>
              )
            }
            return (
              <m.div
                key={step.label}
                className="absolute"
                style={{
                  left: `${(point.x / stage.width) * 100}%`,
                  top: `${(point.y / stage.height) * 100}%`,
                  x: '-18px',
                  y: '-50%',
                }}
              >
                <NodeCard step={step} active={active} align="right" />
              </m.div>
            )
          })}
        </div>

        <TerminalPanel lines={profile.terminalLines} visibleCount={visibleLines} reducedMotion={false} />
      </div>
    </div>
  )
}
