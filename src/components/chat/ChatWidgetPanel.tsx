import { AnimatePresence, m } from 'framer-motion'
import { Bot, WifiOff, X } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useOverlay } from '../../hooks/useOverlay'
import { EASE } from '../../lib/motion'
import { useUIStore } from '../../store/useUIStore'
import { ChatPanel } from '../playground/ChatPanel'

/**
 * Floating "Ask My AI" panel (spec §6.1): glass chat window opened
 * from the desktop launcher button or the mobile dock's Chat item.
 * Reuses the Phase 6 ChatPanel/engine. Non-modal: Esc closes, focus
 * returns to the launcher, page scroll stays free.
 */
export function ChatWidgetPanel({ open }: { open: boolean }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const setChatOpen = useUIStore((s) => s.setChatOpen)
  const [mode, setMode] = useState<'live' | 'offline' | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setChatOpen(false), [setChatOpen])
  useOverlay(open, close, panelRef, {
    lockScroll: false,
    trapFocus: false,
    initialFocusSelector: 'textarea',
  })

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          ref={panelRef}
          role="dialog"
          aria-label="Ask My AI chat"
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: reducedMotion ? 0.1 : 0.32, ease: EASE }}
          className="glass fixed bottom-36 right-4 z-[66] flex h-[min(600px,calc(100svh-190px))] w-[min(400px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl shadow-[0_32px_90px_rgb(0_0_0/0.6)] sm:right-6"
          style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-accent/40 bg-accent/10">
              <Bot size={17} className="text-accent" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">Ask My AI</p>
              <p className="truncate text-[11px] text-muted">Answers only from this portfolio's data</p>
            </div>
            {mode === 'offline' ? (
              <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-accent2/40 bg-accent2/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-accent2">
                <WifiOff size={11} aria-hidden="true" />
                Offline demo
              </span>
            ) : null}
            <button
              type="button"
              onClick={close}
              aria-label="Close chat"
              className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-200 hover:text-accent"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-4 pb-4 pt-4">
            <ChatPanel idPrefix="chat-widget" compact autoFocus onModeChange={setMode} />
          </div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
