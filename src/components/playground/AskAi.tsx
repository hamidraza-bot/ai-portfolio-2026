import { Bot, WifiOff } from 'lucide-react'
import { useState } from 'react'
import { ChatPanel } from './ChatPanel'

/**
 * "Ask My AI" Playground tab (spec §5.6 + §6.1): header + status
 * badge around the shared ChatPanel (Phase 7 extraction — the same
 * panel powers the floating chat widget).
 */
export function AskAi() {
  const [mode, setMode] = useState<'live' | 'offline' | null>(null)

  return (
    <div className="flex flex-col">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/40 bg-accent/10">
          <Bot size={19} className="text-accent" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-semibold text-ink">Ask My AI</p>
          <p className="text-xs text-muted">Answers only from this portfolio's data — nothing invented.</p>
        </div>
        {mode === 'offline' ? (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent2/40 bg-accent2/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent2">
            <WifiOff size={12} aria-hidden="true" />
            Offline demo mode
          </span>
        ) : mode === 'live' ? (
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Live
          </span>
        ) : null}
      </div>
      <ChatPanel idPrefix="ask-ai" onModeChange={setMode} />
    </div>
  )
}
