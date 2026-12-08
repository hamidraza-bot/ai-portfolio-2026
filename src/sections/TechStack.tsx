import { m, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { HexLogo } from '../components/HexLogo'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { profile, type TechItem } from '../data/profile'
import { iconFor } from '../lib/icons'
import { SPRING } from '../lib/motion'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

/* Orbit geometry in a 1000×560 stage space (percent-positioned pills). */
const STAGE_W = 1000
const STAGE_H = 560
const CENTER = { x: STAGE_W / 2, y: STAGE_H / 2 }
const RINGS = [
  { rx: 205, ry: 118, count: 8, depth: 0 },
  { rx: 325, ry: 185, count: 10, depth: 1 },
  { rx: 445, ry: 248, count: 11, depth: 2 },
] as const

interface OrbitPill {
  tech: TechItem
  x: number
  y: number
  depth: number
  index: number
}

function buildOrbit(items: TechItem[]): OrbitPill[] {
  const pills: OrbitPill[] = []
  let cursor = 0
  for (const ring of RINGS) {
    const slice = items.slice(cursor, cursor + ring.count)
    slice.forEach((tech, i) => {
      const angle = (i / Math.max(slice.length, 1)) * Math.PI * 2 + ring.depth * 0.55
      pills.push({
        tech,
        x: CENTER.x + Math.cos(angle) * ring.rx,
        y: CENTER.y + Math.sin(angle) * ring.ry,
        depth: ring.depth,
        index: cursor + i,
      })
    })
    cursor += ring.count
  }
  return pills
}

const DEPTH_CLASSES = [
  'px-4 py-2.5 text-sm opacity-100 shadow-[0_10px_36px_rgb(0_0_0/0.45)]',
  'px-3.5 py-2 text-[13px] opacity-85',
  'px-3 py-1.5 text-xs opacity-55 blur-[1px]',
] as const

function PillContent({ tech, depth }: { tech: TechItem; depth: number }) {
  const Icon = iconFor(tech.icon)
  return (
    <span
      className={cn(
        'glass inline-flex items-center gap-2 whitespace-nowrap rounded-full font-medium text-ink/95 transition-colors duration-200 hover:border-accent/60 hover:text-accent',
        DEPTH_CLASSES[depth],
      )}
    >
      <Icon size={depth === 2 ? 13 : 15} className="shrink-0 text-accent" aria-hidden="true" />
      {tech.name}
    </span>
  )
}

interface OrbitPillProps {
  pill: OrbitPill
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
  stageSize: { w: number; h: number }
  repelEnabled: boolean
}

/** One orbiting pill: springs away from the cursor (≤10px), gentle float. */
function OrbitPillView({ pill, mouseX, mouseY, stageSize, repelEnabled }: OrbitPillProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const px = (pill.x / STAGE_W) * stageSize.w
  const py = (pill.y / STAGE_H) * stageSize.h
  const depthFactor = pill.depth === 0 ? 1 : pill.depth === 1 ? 0.7 : 0.45

  const repelX = useTransform([mouseX, mouseY], ([mx, my]: number[]) => {
    if (!repelEnabled) return 0
    const dx = px - mx
    const dy = py - my
    const dist = Math.hypot(dx, dy) || 1
    if (dist > 190) return 0
    return (dx / dist) * (1 - dist / 190) * 10 * depthFactor
  })
  const repelY = useTransform([mouseX, mouseY], ([mx, my]: number[]) => {
    if (!repelEnabled) return 0
    const dx = px - mx
    const dy = py - my
    const dist = Math.hypot(dx, dy) || 1
    if (dist > 190) return 0
    return (dy / dist) * (1 - dist / 190) * 10 * depthFactor
  })
  const springX = useSpring(repelX, SPRING)
  const springY = useSpring(repelY, SPRING)

  return (
    <m.div
      className="absolute z-10"
      style={{
        left: `${(pill.x / STAGE_W) * 100}%`,
        top: `${(pill.y / STAGE_H) * 100}%`,
        x: springX,
        y: springY,
      }}
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <m.div
          animate={reducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{
            duration: 5 + (pill.index % 4),
            delay: pill.index * 0.22,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <PillContent tech={pill.tech} depth={pill.depth} />
        </m.div>
      </div>
    </m.div>
  )
}

function MarqueeRow({ items, reverse, label }: { items: TechItem[]; reverse?: boolean; label: string }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const list = reducedMotion ? items : [...items, ...items]
  return (
    <div
      className="marquee-wrap relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]"
      aria-label={label}
    >
      <div
        className={cn(
          'flex gap-3',
          reducedMotion
            ? 'flex-wrap'
            : cn('marquee-track w-max pr-3', reverse && 'marquee-reverse'),
        )}
      >
        {list.map((tech, i) => {
          const Icon = iconFor(tech.icon)
          const duplicate = i >= items.length
          return (
            <span
              key={`${tech.name}-${i}`}
              aria-hidden={duplicate || undefined}
              className="glass inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink/90"
            >
              <Icon size={15} className="text-accent" aria-hidden="true" />
              {tech.name}
            </span>
          )
        })}
      </div>
    </div>
  )
}

/**
 * Tech Stack (spec §5.9): hex hub with glass pills orbiting at three
 * depths (connector lines, cursor repel, float), two opposing
 * marquees, and a wrapped floating cloud on mobile.
 */
export function TechStackSection() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const pills = useMemo(() => buildOrbit(profile.techStack), [])
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageSize, setStageSize] = useState({ w: STAGE_W, h: STAGE_H })
  const [finePointer, setFinePointer] = useState(false)
  const mouseX = useMotionValue(-9999)
  const mouseY = useMotionValue(-9999)
  const rafPending = useRef(false)

  useEffect(() => {
    setFinePointer(window.matchMedia('(pointer: fine)').matches)
    const el = stageRef.current
    if (!el) return
    const measure = () => setStageSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!finePointer || reducedMotion || rafPending.current) return
    rafPending.current = true
    const { clientX, clientY } = event
    requestAnimationFrame(() => {
      rafPending.current = false
      const rect = stageRef.current?.getBoundingClientRect()
      if (!rect) return
      mouseX.set(clientX - rect.left)
      mouseY.set(clientY - rect.top)
    })
  }

  const half = Math.ceil(profile.techStack.length / 2)
  const rowA = profile.techStack.slice(0, half)
  const rowB = profile.techStack.slice(half)

  return (
    <Section
      id="stack"
      index="09"
      label="Stack"
      title={[{ text: 'Technology' }, { text: 'I Work With', gradient: true }]}
      intro={profile.stackIntro}
    >
      {/* Desktop / tablet orbit stage */}
      <Reveal index={0} className="hidden md:block">
        <div
          ref={stageRef}
          onMouseMove={onMouseMove}
          onMouseLeave={() => {
            mouseX.set(-9999)
            mouseY.set(-9999)
          }}
          className="relative mx-auto w-full max-w-[1000px]"
          style={{ aspectRatio: `${STAGE_W} / ${STAGE_H}` }}
        >
          <svg
            viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {RINGS.map((ring) => (
              <ellipse
                key={ring.depth}
                cx={CENTER.x}
                cy={CENTER.y}
                rx={ring.rx}
                ry={ring.ry}
                fill="none"
                stroke="rgb(var(--accent-rgb) / 0.10)"
                strokeDasharray="3 7"
              />
            ))}
            {pills.map((pill) => (
              <line
                key={pill.tech.name}
                x1={CENTER.x}
                y1={CENTER.y}
                x2={pill.x}
                y2={pill.y}
                stroke="rgb(var(--accent-rgb) / 0.13)"
                strokeWidth="1"
              />
            ))}
          </svg>

          {/* Hub */}
          <div className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-center">
            <HexLogo size={118} spin />
            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Core stack
            </p>
          </div>

          {pills.map((pill) => (
            <OrbitPillView
              key={pill.tech.name}
              pill={pill}
              mouseX={mouseX}
              mouseY={mouseY}
              stageSize={stageSize}
              repelEnabled={finePointer && !reducedMotion}
            />
          ))}
          <span className="sr-only">
            {profile.techStack.length} technologies orbiting the core stack hub.
          </span>
        </div>
      </Reveal>

      {/* Mobile floating cloud */}
      <div className="md:hidden">
        <div className="mb-6 flex justify-center">
          <HexLogo size={84} spin />
        </div>
        <ul className="flex flex-wrap justify-center gap-2.5" aria-label="Tech stack">
          {profile.techStack.map((tech, i) => {
            const Icon = iconFor(tech.icon)
            return (
              <li
                key={tech.name}
                className={cn(
                  'glass inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium text-ink/95',
                  !reducedMotion && 'animate-float-y',
                )}
                style={reducedMotion ? undefined : { animationDelay: `${(i % 6) * 0.45}s` }}
              >
                <Icon size={14} className="text-accent" aria-hidden="true" />
                {tech.name}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Opposing marquees */}
      <Reveal index={1} className="mt-14 space-y-3">
        <MarqueeRow items={rowA} label="Tech stack marquee, first row" />
        <MarqueeRow items={rowB} reverse label="Tech stack marquee, second row" />
      </Reveal>
    </Section>
  )
}
