import { m } from 'framer-motion'
import { Gauge, LoaderCircle, MessageSquareText, WandSparkles, type LucideIcon } from 'lucide-react'
import { Suspense, lazy, useCallback, useRef, useState, type KeyboardEvent } from 'react'
import { GlassCard } from '../components/GlassCard'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { AskAi } from '../components/playground/AskAi'
import { PromptLab } from '../components/playground/PromptLab'
import { profile } from '../data/profile'
import { SPRING } from '../lib/motion'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

/** transformers.js stays in its own lazy chunk, loaded on first tab open. */
const SentimentLab = lazy(() =>
  import('../components/playground/SentimentLab').then((mod) => ({ default: mod.SentimentLab })),
)

interface TabDef {
  id: string
  label: string
  icon: LucideIcon
}

const TABS: TabDef[] = [
  { id: 'ask', label: 'Ask My AI', icon: MessageSquareText },
  { id: 'sentiment', label: 'Sentiment Lab', icon: Gauge },
  { id: 'prompt', label: 'Prompt Lab', icon: WandSparkles },
]

function TabLoading() {
  return (
    <div className="flex min-h-[320px] items-center justify-center gap-3 text-sm text-muted" role="status">
      <LoaderCircle size={19} className="animate-spin text-accent" aria-hidden="true" />
      Loading demo…
    </div>
  )
}

/**
 * Playground (06 · spec §5.6): glass lab panel with three tabs.
 * Full tablist semantics — roving tabindex, Arrow/Home/End keys,
 * aria-selected — and visited panels stay mounted so chat history
 * and the loaded ML model survive tab switches.
 */
export function PlaygroundSection() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [active, setActive] = useState(0)
  const [visited, setVisited] = useState<ReadonlySet<number>>(() => new Set([0]))
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const activate = useCallback((index: number, focus = false) => {
    setActive(index)
    setVisited((prev) => {
      if (prev.has(index)) return prev
      const next = new Set(prev)
      next.add(index)
      return next
    })
    if (focus) tabRefs.current[index]?.focus()
  }, [])

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (event.key === 'ArrowRight') next = (active + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (active - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    if (next !== null) {
      event.preventDefault()
      activate(next, true)
    }
  }

  return (
    <Section
      id="playground"
      index="06"
      label="Playground"
      title={[{ text: 'Live AI' }, { text: 'Playground', gradient: true }]}
      intro={profile.playgroundIntro}
    >
      <Reveal index={0}>
        <GlassCard featured spotlight={false} className="overflow-hidden p-0">
          <div
            role="tablist"
            aria-label="AI playground demos"
            onKeyDown={onTabKeyDown}
            className="flex flex-wrap gap-1 border-b border-line bg-bg2/50 p-2 sm:p-3"
          >
            {TABS.map((tab, index) => {
              const Icon = tab.icon
              const selected = index === active
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  id={`playground-tab-${tab.id}`}
                  aria-selected={selected}
                  aria-controls={`playground-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => activate(index)}
                  className={cn(
                    'relative flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-200 sm:flex-none sm:px-5',
                    selected ? 'text-bg' : 'text-muted hover:text-accent',
                  )}
                >
                  {selected ? (
                    <m.span
                      layoutId="playground-tab-pill"
                      className="absolute inset-0 rounded-xl bg-gradient-to-br from-accent to-accent2"
                      transition={reducedMotion ? { duration: 0 } : { type: 'spring', ...SPRING }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon size={17} className="relative z-10 shrink-0" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>

          {TABS.map((tab, index) => (
            <div
              key={tab.id}
              role="tabpanel"
              id={`playground-panel-${tab.id}`}
              aria-labelledby={`playground-tab-${tab.id}`}
              hidden={index !== active}
              className="p-5 sm:p-7 md:p-8"
            >
              {visited.has(index) ? (
                tab.id === 'ask' ? (
                  <AskAi />
                ) : tab.id === 'sentiment' ? (
                  <Suspense fallback={<TabLoading />}>
                    <SentimentLab />
                  </Suspense>
                ) : (
                  <PromptLab />
                )
              ) : null}
            </div>
          ))}

          <div className="border-t border-line bg-bg2/50 px-5 py-3.5 sm:px-7 md:px-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
              Demos run client-side · Chat falls back to on-page data when the API is offline
            </p>
          </div>
        </GlassCard>
      </Reveal>
    </Section>
  )
}
