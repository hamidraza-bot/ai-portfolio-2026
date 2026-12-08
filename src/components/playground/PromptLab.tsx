import { m } from 'framer-motion'
import { Check, Copy, Lightbulb, RotateCcw, WandSparkles } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { profile } from '../../data/profile'
import { EASE } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'
import { StreamingText } from './StreamingText'

/**
 * Prompt Lab tab (spec §5.6): pick an engineered prompt and watch a
 * streaming-style typed response. Outputs are mock data from
 * profile.ts and always labeled "Demo response" — no live model call.
 */
export function PromptLab() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [selected, setSelected] = useState(0)
  const [runKey, setRunKey] = useState(0)
  const [copied, setCopied] = useState(false)
  const copyTimer = useRef(0)

  const item = profile.promptLab[selected] ?? profile.promptLab[0]

  const select = useCallback((index: number) => {
    setSelected(index)
    setRunKey((key) => key + 1)
    setCopied(false)
  }, [])

  const copyPrompt = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(item.prompt)
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }, [item.prompt])

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-accent/10">
          <WandSparkles size={19} className="text-accent" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-ink">Prompt Lab</p>
          <p className="text-xs text-muted">Guardrailed prompts, exactly as designed for production agents.</p>
        </div>
        <span className="ml-auto rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent2">
          Demo responses
        </span>
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2" role="listbox" aria-label="Sample prompts">
        {profile.promptLab.map((sample, index) => (
          <button
            key={sample.title}
            type="button"
            role="option"
            aria-selected={index === selected}
            onClick={() => select(index)}
            className={cn(
              'min-h-[52px] rounded-2xl border px-4 py-3 text-left transition-colors duration-200',
              index === selected
                ? 'border-accent/60 bg-accent/10 text-ink'
                : 'glass text-ink/85 hover:border-accent/40 hover:text-accent',
            )}
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-accent2">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="mt-0.5 block text-sm font-semibold leading-snug">{sample.title}</span>
          </button>
        ))}
      </div>

      <m.div
        key={`${selected}-${runKey}`}
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="mt-5 grid gap-4 lg:grid-cols-2"
      >
        <div className="rounded-2xl border border-line bg-bg2/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="hud-label">Engineered prompt</p>
            <button
              type="button"
              onClick={() => void copyPrompt()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted transition-colors duration-200 hover:text-accent"
              aria-live="polite"
            >
              {copied ? <Check size={13} className="text-accent" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="mt-3 whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-ink/90">
            {item.prompt}
          </pre>
        </div>

        <div className="flex flex-col rounded-2xl border border-line bg-bg2/60 p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="hud-label">Streamed output</p>
            <button
              type="button"
              onClick={() => setRunKey((key) => key + 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-muted transition-colors duration-200 hover:text-accent"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Replay
            </button>
          </div>
          <div className="mt-3 flex-1 font-mono text-[13px] leading-relaxed text-accent" aria-live="polite">
            <StreamingText
              key={runKey}
              text={item.response}
              chunkSize={2}
              tickMs={16}
              startDelayMs={450}
            />
          </div>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-muted">
            Demo response — mock output, no live model call
          </p>
        </div>
      </m.div>

      <div className="glass mt-4 flex gap-3 rounded-2xl p-5">
        <Lightbulb size={19} className="mt-0.5 shrink-0 text-accent2" aria-hidden="true" />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent">Technique</p>
          <p className="mt-1 text-sm leading-relaxed text-ink/90">{item.note}</p>
        </div>
      </div>
    </div>
  )
}
