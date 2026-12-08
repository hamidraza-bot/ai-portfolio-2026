import { MessageSquare, X } from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { playTick, playWhoosh } from '../lib/sound'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

const CommandPalette = lazy(() =>
  import('./palette/CommandPalette').then((mod) => ({ default: mod.CommandPalette })),
)
const Terminal = lazy(() =>
  import('./terminal/Terminal').then((mod) => ({ default: mod.Terminal })),
)
const MatrixRain = lazy(() =>
  import('./effects/MatrixRain').then((mod) => ({ default: mod.MatrixRain })),
)
const ChatWidgetPanel = lazy(() =>
  import('./chat/ChatWidgetPanel').then((mod) => ({ default: mod.ChatWidgetPanel })),
)

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  )
}

/**
 * Global keyboard shortcuts (spec §3.7, §6.2, §6.3):
 * Cmd/Ctrl+K palette · backtick or "/" terminal · Konami matrix rain.
 * Also plays the theme-switch whoosh when sound is enabled.
 */
function GlobalShortcuts() {
  const theme = useUIStore((s) => s.theme)
  const firstTheme = useRef(true)
  const konamiIndex = useRef(0)

  useEffect(() => {
    if (firstTheme.current) {
      firstTheme.current = false
      return
    }
    playWhoosh()
  }, [theme])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useUIStore.getState()
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!state.paletteOpen) playWhoosh()
        state.setPaletteOpen(!state.paletteOpen)
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTypingTarget(event.target)) return

      // Konami sequence (skipped under reduced motion).
      const expected = KONAMI[konamiIndex.current]
      const pressed = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (pressed === expected) {
        konamiIndex.current++
        if (konamiIndex.current === KONAMI.length) {
          konamiIndex.current = 0
          if (!state.reducedMotion) state.setMatrixOn(true)
        }
      } else {
        konamiIndex.current = pressed === KONAMI[0] ? 1 : 0
      }

      if ((event.key === '`' || event.key === '/') && !state.paletteOpen) {
        event.preventDefault()
        state.setTerminalOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return null
}

/**
 * Hosts the Phase 7 overlays: lazy command palette, terminal, matrix
 * rain, chat widget (+ its desktop launcher), and global shortcuts.
 * Lazy chunks load on first open, keeping the initial bundle lean.
 */
export function OverlayHost() {
  const paletteOpen = useUIStore((s) => s.paletteOpen)
  const terminalOpen = useUIStore((s) => s.terminalOpen)
  const chatOpen = useUIStore((s) => s.chatOpen)
  const setChatOpen = useUIStore((s) => s.setChatOpen)
  const matrixOn = useUIStore((s) => s.matrixOn)
  const setMatrixOn = useUIStore((s) => s.setMatrixOn)
  const menuOpen = useUIStore((s) => s.menuOpen)

  const handleMatrixDone = useCallback(() => setMatrixOn(false), [setMatrixOn])

  const [paletteLoaded, setPaletteLoaded] = useState(false)
  const [terminalLoaded, setTerminalLoaded] = useState(false)
  const [chatLoaded, setChatLoaded] = useState(false)

  useEffect(() => {
    if (paletteOpen) setPaletteLoaded(true)
  }, [paletteOpen])
  useEffect(() => {
    if (terminalOpen) setTerminalLoaded(true)
  }, [terminalOpen])
  useEffect(() => {
    if (chatOpen) setChatLoaded(true)
  }, [chatOpen])

  return (
    <>
      <GlobalShortcuts />

      {/* Desktop chat launcher (mobile uses the dock's Chat item). */}
      {!menuOpen ? (
        <button
          type="button"
          onClick={() => {
            playTick()
            setChatOpen(!chatOpen)
          }}
          aria-expanded={chatOpen}
          aria-label={chatOpen ? 'Close Ask My AI chat' : 'Open Ask My AI chat'}
          className={cn(
            'fixed bottom-20 right-6 z-[65] hidden h-14 w-14 place-items-center rounded-full shadow-[0_16px_48px_rgb(0_0_0/0.5)] transition-all duration-200 md:grid',
            chatOpen
              ? 'glass text-accent'
              : 'bg-gradient-to-br from-accent to-accent2 text-bg hover:brightness-110',
          )}
        >
          {chatOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <>
              <MessageSquare size={22} aria-hidden="true" />
              <span className="absolute right-1 top-1 flex h-3 w-3" aria-hidden="true">
                <span className="absolute h-full w-full animate-pulse-ring rounded-full bg-accent2" />
                <span className="h-3 w-3 rounded-full bg-accent2" />
              </span>
            </>
          )}
        </button>
      ) : null}

      <Suspense fallback={null}>
        {paletteLoaded ? <CommandPalette open={paletteOpen} /> : null}
        {terminalLoaded ? <Terminal open={terminalOpen} /> : null}
        {chatLoaded ? <ChatWidgetPanel open={chatOpen} /> : null}
        {matrixOn ? <MatrixRain onDone={handleMatrixDone} /> : null}
      </Suspense>
    </>
  )
}
