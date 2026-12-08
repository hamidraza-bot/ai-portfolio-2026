import { m } from 'framer-motion'
import { Bot, Send, User } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { profile } from '../../data/profile'
import { RateLimiter, answerOffline, fetchChatAnswer } from '../../lib/chatEngine'
import { EASE } from '../../lib/motion'
import { cn } from '../../lib/utils'
import { useUIStore } from '../../store/useUIStore'
import { StreamingText } from './StreamingText'

const MAX_CHARS = 500

type MessageSource = 'live' | 'offline' | 'system'

interface ChatMessage {
  id: number
  role: 'assistant' | 'user'
  text: string
  source?: MessageSource
  streaming?: boolean
}

let nextId = 1

function TypingDots() {
  return (
    <span className="flex items-center gap-1.5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <m.span
          key={i}
          className="h-2 w-2 rounded-full bg-accent"
          animate={{ opacity: [0.25, 1, 0.25], scale: [0.85, 1.1, 0.85] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
        />
      ))}
    </span>
  )
}

interface ChatPanelProps {
  /** Unique prefix for element ids (tab + widget instances coexist). */
  idPrefix: string
  /** Compact layout for the floating widget: list flexes to fill. */
  compact?: boolean
  /** Focus the textarea on mount (widget open). */
  autoFocus?: boolean
  /** Reports live/offline mode so parents can show the status badge. */
  onModeChange?: (mode: 'live' | 'offline') => void
}

/**
 * Shared "Ask My AI" conversation UI (spec §6.1) used by the Phase 6
 * Playground tab and the Phase 7 floating widget — one engine
 * (chatEngine), one message flow. Tries POST /api/chat first
 * (endpoint lands in Phase 8); on any failure the offline engine
 * answers from profile.ts only. Rate limit: 8 sends/minute.
 */
export function ChatPanel({ idPrefix, compact = false, autoFocus = false, onModeChange }: ChatPanelProps) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: 'assistant', text: profile.chatGreeting, source: 'offline' },
  ])
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const limiterRef = useRef(new RateLimiter(8, 60_000))
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const busyRef = useRef(false)

  const scrollToLatest = useCallback(() => {
    const el = listRef.current
    if (!el) return
    el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [reducedMotion])

  useEffect(() => {
    scrollToLatest()
  }, [messages, thinking, scrollToLatest])

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  const finishStreaming = useCallback(
    (id: number) => {
      setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, streaming: false } : msg)))
      busyRef.current = false
      scrollToLatest()
    },
    [scrollToLatest],
  )

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_CHARS)
      if (!text || busyRef.current) return
      if (!limiterRef.current.tryAcquire()) {
        const wait = limiterRef.current.retryAfterSeconds()
        setMessages((prev) => [
          ...prev,
          {
            id: nextId++,
            role: 'assistant',
            text: `You're sending messages quickly — please wait ${wait}s and try again.`,
            source: 'system',
          },
        ])
        return
      }
      busyRef.current = true
      setDraft('')
      setMessages((prev) => [...prev, { id: nextId++, role: 'user', text }])
      setThinking(true)

      const live = await fetchChatAnswer(text)
      const reply = live ?? answerOffline(text, profile).text
      const source: MessageSource = live ? 'live' : 'offline'
      onModeChange?.(source)
      setThinking(false)
      const id = nextId++
      setMessages((prev) => [...prev, { id, role: 'assistant', text: reply, source, streaming: true }])
    },
    [onModeChange],
  )

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void send(draft)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void send(draft)
    }
  }

  const busy = thinking || messages.some((msg) => msg.streaming)
  const inputId = `${idPrefix}-input`

  return (
    <div className={cn('flex flex-col', compact && 'min-h-0 flex-1')}>
      <div
        ref={listRef}
        data-lenis-prevent
        className={cn(
          'space-y-4 overflow-y-auto rounded-2xl border border-line bg-bg2/60 p-4 sm:p-5',
          compact ? 'min-h-0 flex-1' : 'h-[340px] sm:h-[380px]',
        )}
        aria-live="polite"
        aria-label="Conversation with the portfolio assistant"
      >
        {messages.map((msg) => (
          <m.div
            key={msg.id}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className={cn('flex gap-2.5', msg.role === 'user' && 'flex-row-reverse')}
          >
            <span
              className={cn(
                'grid h-8 w-8 shrink-0 place-items-center rounded-full border',
                msg.role === 'user'
                  ? 'border-accent2/40 bg-accent2/10 text-accent2'
                  : 'border-accent/40 bg-accent/10 text-accent',
              )}
              aria-hidden="true"
            >
              {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
            </span>
            <div
              className={cn(
                'max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed sm:max-w-[75%]',
                msg.role === 'user'
                  ? 'rounded-tr-md bg-accent/15 text-ink'
                  : 'glass rounded-tl-md text-ink/95',
              )}
            >
              {msg.streaming ? (
                <StreamingText text={msg.text} onDone={() => finishStreaming(msg.id)} />
              ) : (
                <span className="whitespace-pre-line">{msg.text}</span>
              )}
              {msg.role === 'assistant' && msg.source === 'offline' && msg.id !== 0 ? (
                <span className="mt-2 block font-mono text-[10px] uppercase tracking-widest text-muted">
                  Answered from on-page data
                </span>
              ) : null}
            </div>
          </m.div>
        ))}
        {thinking ? (
          <div className="flex gap-2.5" role="status" aria-label="Assistant is thinking">
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 text-accent"
              aria-hidden="true"
            >
              <Bot size={15} />
            </span>
            <div className="glass flex items-center rounded-2xl rounded-tl-md px-4 py-3.5">
              <TypingDots />
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Suggested questions">
        {profile.chatSuggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            disabled={busy}
            onClick={() => void send(suggestion)}
            className="glass min-h-[44px] rounded-full px-4 py-2 text-left text-xs font-medium text-ink/90 transition-colors duration-200 hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-4">
        <label htmlFor={inputId} className="sr-only">
          Ask a question about skills, projects, services or availability
        </label>
        <div className="glass flex items-end gap-2 rounded-2xl p-2 pl-4">
          <textarea
            ref={inputRef}
            id={inputId}
            value={draft}
            onChange={(event) => setDraft(event.target.value.slice(0, MAX_CHARS))}
            onKeyDown={onKeyDown}
            rows={2}
            maxLength={MAX_CHARS}
            placeholder="Ask about projects, pricing, skills…"
            className="min-h-[44px] flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-muted"
          />
          <div className="flex shrink-0 flex-col items-end gap-1">
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              aria-label="Send message"
              className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-bg transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={18} aria-hidden="true" />
            </button>
            <span className="font-mono text-[10px] text-muted" aria-hidden="true">
              {draft.length}/{MAX_CHARS}
            </span>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">
          Enter to send · Shift+Enter for a new line · 8 messages/minute
        </p>
      </form>
    </div>
  )
}
