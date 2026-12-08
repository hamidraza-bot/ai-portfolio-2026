import { AnimatePresence, m } from 'framer-motion'
import { SquareTerminal, X } from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { profile } from '../../data/profile'
import { useOverlay } from '../../hooks/useOverlay'
import { burstConfetti } from '../../lib/confetti'
import { EASE } from '../../lib/motion'
import { scrollToSection } from '../../lib/scroll'
import {
  TERMINAL_COMMANDS,
  parseTerminalCommand,
  resolveTheme,
} from '../../lib/terminal'
import { cn } from '../../lib/utils'
import { THEME_LABELS, useUIStore } from '../../store/useUIStore'

interface TerminalLine {
  id: number
  kind: 'input' | 'output' | 'accent'
  text: string
}

let lineId = 0
const line = (kind: TerminalLine['kind'], text: string): TerminalLine => ({
  id: lineId++,
  kind,
  text,
})

const PROMPT = `visitor@${profile.githubUsername}:~$`

function welcomeLines(): TerminalLine[] {
  return [
    line('accent', `${profile.brand} — portfolio terminal`),
    line('output', "Type 'help' to see what this thing can do. Esc closes."),
  ]
}

/**
 * Terminal easter egg (spec §6.2): backtick or "/" opens a mini
 * terminal — help / about / skills / projects / theme / contact /
 * clear / sudo hire-me. All output is composed from profile.ts.
 * Lazy-loaded; focus-trapped; command history with ↑/↓.
 */
export function Terminal({ open }: { open: boolean }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const setTerminalOpen = useUIStore((s) => s.setTerminalOpen)
  const setTheme = useUIStore((s) => s.setTheme)
  const [lines, setLines] = useState<TerminalLine[]>(welcomeLines)
  const [draft, setDraft] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => setTerminalOpen(false), [setTerminalOpen])
  useOverlay(open, close, panelRef, { initialFocusRef: inputRef })

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [lines, reducedMotion])

  const execute = useCallback(
    (raw: string) => {
      const parsed = parseTerminalCommand(raw)
      const echo = line('input', `${PROMPT} ${raw.trim()}`)
      if (parsed.name === 'empty') {
        setLines((prev) => [...prev, echo])
        return
      }
      if (parsed.name === 'clear') {
        setLines(welcomeLines())
        return
      }
      const out: TerminalLine[] = []
      switch (parsed.name) {
        case 'help':
          out.push(line('accent', 'Available commands:'))
          for (const cmd of TERMINAL_COMMANDS) {
            out.push(line('output', `  ${cmd.usage.padEnd(28)} ${cmd.blurb}`))
          }
          break
        case 'about':
          out.push(line('accent', `${profile.name} — ${profile.roles[0]}`))
          out.push(line('output', profile.tagline))
          out.push(line('output', `${profile.location} · ${profile.availability}`))
          out.push(line('output', `Open to: ${profile.openTo.join(', ')}`))
          break
        case 'skills':
          out.push(line('accent', `Top ${Math.min(8, profile.skills.length)} skills:`))
          for (const skill of profile.skills.slice(0, 8)) {
            out.push(line('output', `  ${skill.name.padEnd(28)} ${skill.level}%`))
          }
          out.push(line('output', `Plus ${profile.allSkills.length} listed on LinkedIn.`))
          break
        case 'projects':
          out.push(line('accent', `${profile.projects.length} shipped projects:`))
          for (const project of profile.projects) {
            out.push(line('output', `  ${project.title} [${project.category}]`))
          }
          out.push(line('output', 'Press Ctrl+K and search a title to open its case study.'))
          break
        case 'theme': {
          const theme = resolveTheme(parsed.arg)
          if (!theme) {
            out.push(line('output', `Unknown theme "${parsed.arg}". Try: emerald, cyan, violet, amber.`))
          } else {
            setTheme(theme)
            out.push(line('accent', `Theme set to ${THEME_LABELS[theme]}.`))
          }
          break
        }
        case 'contact':
          out.push(line('accent', 'Get in touch:'))
          out.push(line('output', `  Email    ${profile.email}`))
          out.push(line('output', `  GitHub   ${profile.social.github}`))
          out.push(line('output', `  LinkedIn ${profile.social.linkedin}`))
          out.push(line('output', `  Fiverr   ${profile.social.fiverr}`))
          out.push(line('output', "Jumping to the contact section — the form is right there."))
          window.setTimeout(() => {
            // Skip if the user already closed the terminal manually.
            if (!useUIStore.getState().terminalOpen) return
            close()
            scrollToSection('contact')
          }, 900)
          break
        case 'sudo-hire-me': {
          out.push(line('accent', 'sudo: hire-me executed successfully.'))
          out.push(line('output', profile.terminalJoke))
          if (!reducedMotion) {
            burstConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 130)
          }
          break
        }
        default:
          out.push(line('output', `command not found: ${parsed.normalized.split(' ')[0]} — type 'help'`))
      }
      setLines((prev) => [...prev, echo, ...out])
    },
    [close, reducedMotion, setTheme],
  )

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const raw = draft
    setDraft('')
    setHistoryIndex(-1)
    if (raw.trim()) setHistory((prev) => [raw, ...prev].slice(0, 30))
    execute(raw)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      const next = Math.min(historyIndex + 1, history.length - 1)
      if (next >= 0) {
        setHistoryIndex(next)
        setDraft(history[next])
      }
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = historyIndex - 1
      setHistoryIndex(next)
      setDraft(next >= 0 ? history[next] : '')
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          className="fixed inset-0 z-[80] flex items-end justify-center px-4 pb-[8vh] sm:items-center sm:pb-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          role="presentation"
        >
          <button
            type="button"
            data-backdrop
            aria-label="Close terminal"
            onClick={close}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            tabIndex={-1}
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Portfolio terminal"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.99 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.3, ease: EASE }}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('button')) return
              inputRef.current?.focus()
            }}
            className="relative flex max-h-[70svh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-accent/25 bg-[#020805]/95 shadow-[0_32px_90px_rgb(0_0_0/0.65)] backdrop-blur-xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-5 py-3">
              <SquareTerminal size={17} className="text-accent" aria-hidden="true" />
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
                {PROMPT.replace('visitor@', '')}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close terminal"
                className="ml-auto grid h-11 w-11 place-items-center rounded-full text-muted transition-colors duration-200 hover:text-accent"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div
              ref={scrollRef}
              data-lenis-prevent
              className="min-h-[220px] flex-1 overflow-y-auto px-5 py-4 font-mono text-[13px] leading-relaxed"
              aria-live="polite"
              aria-label="Terminal output"
            >
              {lines.map((entry) => (
                <p
                  key={entry.id}
                  className={cn(
                    'whitespace-pre-wrap break-words',
                    entry.kind === 'input' && 'text-ink',
                    entry.kind === 'output' && 'text-muted',
                    entry.kind === 'accent' && 'font-semibold text-accent',
                  )}
                >
                  {entry.text}
                </p>
              ))}
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line px-5 py-2">
              <label htmlFor="terminal-input" className="sr-only">
                Terminal command
              </label>
              <span className="shrink-0 font-mono text-[13px] font-semibold text-accent2" aria-hidden="true">
                {PROMPT}
              </span>
              <input
                ref={inputRef}
                id="terminal-input"
                type="text"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="help"
                className="h-11 min-w-0 flex-1 bg-transparent font-mono text-[13px] text-ink outline-none placeholder:text-muted/60"
              />
              <span className="caret-blink font-mono text-accent" aria-hidden="true">
                ▌
              </span>
            </form>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
