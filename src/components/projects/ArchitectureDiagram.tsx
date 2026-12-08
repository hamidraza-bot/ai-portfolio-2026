import { m } from 'framer-motion'
import { EASE } from '../../lib/motion'
import { useUIStore } from '../../store/useUIStore'

const NODE_W = 176
const NODE_H = 76
const GAP = 46
const PAD = 18
const MAX_CHARS = 21
const MAX_LINES = 3

/** Word-wrap a node label into at most MAX_LINES short lines. */
function wrapLabel(label: string): string[] {
  const words = label.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const next = current ? `${current} ${word}` : word
    if (next.length <= MAX_CHARS) {
      current = next
    } else {
      if (current) lines.push(current)
      current = word.length > MAX_CHARS ? `${word.slice(0, MAX_CHARS - 1)}…` : word
    }
    if (lines.length === MAX_LINES) break
  }
  if (current && lines.length < MAX_LINES) lines.push(current)
  if (lines.length === MAX_LINES) {
    const joined = lines.join(' ')
    if (joined.length < label.length) {
      lines[MAX_LINES - 1] = `${lines[MAX_LINES - 1].slice(0, MAX_CHARS - 1)}…`
    }
  }
  return lines.length > 0 ? lines : [label]
}

interface ArchitectureDiagramProps {
  nodes: string[]
}

/**
 * Animated SVG architecture flow (spec §5.5): nodes fade/scale in with
 * a stagger while connector paths draw themselves. Horizontal scroll
 * on narrow screens; static under reduced motion.
 */
export function ArchitectureDiagram({ nodes }: ArchitectureDiagramProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const width = PAD * 2 + nodes.length * NODE_W + (nodes.length - 1) * GAP
  const height = PAD * 2 + NODE_H
  const midY = PAD + NODE_H / 2

  return (
    <div className="no-scrollbar overflow-x-auto rounded-3xl border border-line bg-white/[0.02] p-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[620px]"
        role="img"
        aria-label={`Architecture flow: ${nodes.join(', then ')}`}
      >
        <defs>
          <linearGradient id="arch-flow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(var(--accent-rgb))" />
            <stop offset="100%" stopColor="rgb(var(--accent2-rgb))" />
          </linearGradient>
        </defs>

        {nodes.slice(0, -1).map((node, i) => {
          const x1 = PAD + (i + 1) * NODE_W + i * GAP
          const x2 = x1 + GAP
          return (
            <g key={`link-${node}-${i}`}>
              <m.path
                d={`M ${x1} ${midY} H ${x2 - 8}`}
                fill="none"
                stroke="url(#arch-flow)"
                strokeWidth={2}
                strokeLinecap="round"
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: 0.5,
                  delay: reducedMotion ? 0 : 0.35 + i * 0.22,
                  ease: EASE,
                }}
              />
              <m.path
                d={`M ${x2 - 10} ${midY - 5} L ${x2 - 1} ${midY} L ${x2 - 10} ${midY + 5} Z`}
                fill="rgb(var(--accent2-rgb))"
                initial={reducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.3,
                  delay: reducedMotion ? 0 : 0.75 + i * 0.22,
                  ease: EASE,
                }}
              />
            </g>
          )
        })}

        {nodes.map((node, i) => {
          const x = PAD + i * (NODE_W + GAP)
          const lines = wrapLabel(node)
          const firstLineY = midY - ((lines.length - 1) * 15) / 2 + 4
          return (
            <m.g
              key={`node-${node}-${i}`}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.45,
                delay: reducedMotion ? 0 : i * 0.22,
                ease: EASE,
              }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            >
              <rect
                x={x}
                y={PAD}
                width={NODE_W}
                height={NODE_H}
                rx={16}
                fill="rgb(255 255 255 / 0.04)"
                stroke="rgb(var(--accent-rgb) / 0.4)"
                strokeWidth={1.2}
              />
              <text
                x={x + 14}
                y={PAD + 20}
                fill="rgb(var(--accent2-rgb))"
                fontSize={10}
                fontFamily="'JetBrains Mono', monospace"
                fontWeight={700}
              >
                {String(i + 1).padStart(2, '0')}
              </text>
              {lines.map((line, lineIndex) => (
                <text
                  key={`${node}-line-${lineIndex}`}
                  x={x + NODE_W / 2}
                  y={firstLineY + lineIndex * 15}
                  textAnchor="middle"
                  fill="rgb(var(--text-rgb))"
                  fontSize={12.5}
                  fontFamily="'Inter', sans-serif"
                  fontWeight={600}
                >
                  {line}
                </text>
              ))}
            </m.g>
          )
        })}
      </svg>
    </div>
  )
}
