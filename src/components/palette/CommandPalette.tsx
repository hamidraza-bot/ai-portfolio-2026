import { AnimatePresence, m } from 'framer-motion'
import {
  Check,
  Copy,
  CornerDownLeft,
  Download,
  ExternalLink,
  FolderKanban,
  Hash,
  MessageSquare,
  Palette,
  Search,
  SquareTerminal,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { profile } from '../../data/profile'
import { useOverlay } from '../../hooks/useOverlay'
import { copyToClipboard } from '../../lib/clipboard'
import { fuzzyFilter } from '../../lib/fuzzy'
import { EASE } from '../../lib/motion'
import { getLenis, scrollToSection, scrollToTop } from '../../lib/scroll'
import { SECTIONS } from '../../lib/sections'
import { initAudio, playTick } from '../../lib/sound'
import { cn } from '../../lib/utils'
import { THEME_LABELS, THEME_ORDER, useUIStore, type ThemeName } from '../../store/useUIStore'

interface PaletteAction {
  id: string
  label: string
  group: string
  keywords: string
  icon: LucideIcon
  hint?: string
  run: () => void
}

function openProject(slug: string): void {
  const target = document.getElementById('projects')
  const lenis = getLenis()
  if (target && lenis) lenis.scrollTo(target, { immediate: true, offset: -96 })
  else target?.scrollIntoView()
  // The Phase 5 hashchange listener opens the case study dialog.
  window.location.hash = `project-${slug}`
}

function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

/**
 * Command palette (spec §3.7): Cmd/Ctrl+K glass modal with fuzzy
 * search over section jumps, project case studies, themes, and quick
 * actions. Full keyboard support + focus trap. Lazy-loaded.
 */
export function CommandPalette({ open }: { open: boolean }) {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const setPaletteOpen = useUIStore((s) => s.setPaletteOpen)
  const setTheme = useUIStore((s) => s.setTheme)
  const theme = useUIStore((s) => s.theme)
  const setChatOpen = useUIStore((s) => s.setChatOpen)
  const setTerminalOpen = useUIStore((s) => s.setTerminalOpen)
  const soundOn = useUIStore((s) => s.soundOn)
  const setSoundOn = useUIStore((s) => s.setSoundOn)
  const motionOverride = useUIStore((s) => s.motionOverride)
  const setMotionOverride = useUIStore((s) => s.setMotionOverride)

  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  const close = () => setPaletteOpen(false)
  useOverlay(open, close, panelRef, { initialFocusRef: inputRef })

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      setCopied(false)
    }
  }, [open])

  const actions = useMemo<PaletteAction[]>(() => {
    const closeAnd = (fn: () => void) => () => {
      close()
      fn()
    }
    const sectionActions: PaletteAction[] = SECTIONS.map((section) => ({
      id: `section-${section.id}`,
      label: `Go to ${section.label.charAt(0) + section.label.slice(1).toLowerCase()}`,
      group: 'Sections',
      keywords: `${section.id} ${section.label} jump section ${section.index}`,
      icon: Hash,
      hint: section.index,
      run: closeAnd(() =>
        section.id === 'hero' ? scrollToTop() : scrollToSection(section.id),
      ),
    }))
    const projectActions: PaletteAction[] = profile.projects.map((project) => ({
      id: `project-${project.slug}`,
      label: `Open case study: ${project.title}`,
      group: 'Projects',
      keywords: `${project.slug} ${project.category} ${project.tags.join(' ')}`,
      icon: FolderKanban,
      run: closeAnd(() => openProject(project.slug)),
    }))
    const themeActions: PaletteAction[] = THEME_ORDER.map((name: ThemeName) => ({
      id: `theme-${name}`,
      label: `Theme: ${THEME_LABELS[name]}${theme === name ? ' (current)' : ''}`,
      group: 'Appearance',
      keywords: `theme color ${name} ${THEME_LABELS[name]}`,
      icon: Palette,
      run: closeAnd(() => setTheme(name)),
    }))
    const quickActions: PaletteAction[] = [
      {
        id: 'copy-email',
        label: copied ? 'Email copied ✓' : 'Copy email address',
        group: 'Quick actions',
        keywords: `email copy contact ${profile.email}`,
        icon: copied ? Check : Copy,
        run: () => {
          void copyToClipboard(profile.email).then((ok) => {
            if (ok) {
              setCopied(true)
              window.setTimeout(close, 450)
            }
          })
        },
      },
      {
        id: 'download-cv',
        label: 'Download CV',
        group: 'Quick actions',
        keywords: 'cv resume download pdf',
        icon: Download,
        run: closeAnd(() => openExternal(profile.cvUrl)),
      },
      {
        id: 'open-chat',
        label: 'Ask My AI',
        group: 'Quick actions',
        keywords: 'chat ai assistant ask question',
        icon: MessageSquare,
        run: closeAnd(() => setChatOpen(true)),
      },
      {
        id: 'open-terminal',
        label: 'Open terminal',
        group: 'Quick actions',
        keywords: 'terminal console easter egg sudo',
        icon: SquareTerminal,
        hint: '`',
        run: closeAnd(() => setTerminalOpen(true)),
      },
      {
        id: 'toggle-sound',
        label: soundOn ? 'Turn UI sound off' : 'Turn UI sound on',
        group: 'Quick actions',
        keywords: 'sound audio volume mute',
        icon: soundOn ? VolumeX : Volume2,
        run: closeAnd(() => {
          if (!soundOn) initAudio()
          setSoundOn(!soundOn)
        }),
      },
      {
        id: 'toggle-motion',
        label: motionOverride ? 'Allow full motion' : 'Reduce motion',
        group: 'Quick actions',
        keywords: 'motion animation reduce accessibility',
        icon: Palette,
        run: closeAnd(() => setMotionOverride(!motionOverride)),
      },
    ]
    const linkActions: PaletteAction[] = [
      { label: 'GitHub', url: profile.social.github },
      { label: 'LinkedIn', url: profile.social.linkedin },
      { label: 'Fiverr', url: profile.social.fiverr },
      { label: 'Upwork', url: profile.social.upwork },
    ]
      .filter((link) => link.url.length > 0)
      .map((link) => ({
        id: `link-${link.label.toLowerCase()}`,
        label: `Open ${link.label}`,
        group: 'Links',
        keywords: `${link.label} profile social external`,
        icon: ExternalLink,
        run: closeAnd(() => openExternal(link.url)),
      }))
    return [...sectionActions, ...projectActions, ...themeActions, ...quickActions, ...linkActions]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, copied, soundOn, motionOverride])

  const results = useMemo(
    () => fuzzyFilter(query, actions, (action) => `${action.label} ${action.keywords} ${action.group}`),
    [query, actions],
  )

  useEffect(() => {
    setActive(0)
  }, [query])

  useEffect(() => {
    listRef.current
      ?.querySelector(`#palette-option-${active}`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const runActive = () => {
    const action = results[active]
    if (!action) return
    playTick()
    action.run()
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((prev) => (results.length ? (prev + 1) % results.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      runActive()
    }
  }

  const searching = query.trim().length > 0
  let lastGroup = ''

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[10vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          role="presentation"
        >
          <button
            type="button"
            data-backdrop
            aria-label="Close command palette"
            onClick={close}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            tabIndex={-1}
          />
          <m.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: reducedMotion ? 0.1 : 0.28, ease: EASE }}
            className="glass relative w-full max-w-xl overflow-hidden rounded-3xl shadow-[0_32px_90px_rgb(0_0_0/0.6)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Search size={19} className="shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-listbox"
                aria-activedescendant={results.length ? `palette-option-${active}` : undefined}
                aria-label="Search commands"
                placeholder="Jump to a section, project, theme…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
                className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close command palette"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-200 hover:text-accent"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <ul
              ref={listRef}
              id="palette-listbox"
              role="listbox"
              aria-label="Commands"
              data-lenis-prevent
              className="max-h-[46vh] overflow-y-auto p-2"
            >
              {results.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-muted" role="option" aria-selected="false">
                  No commands match “{query}”.
                </li>
              ) : (
                results.map((action, i) => {
                  const Icon = action.icon
                  const showGroup = !searching && action.group !== lastGroup
                  lastGroup = action.group
                  return (
                    <li key={action.id} role="presentation">
                      {showGroup ? (
                        <p className="px-3 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-muted" aria-hidden="true">
                          {action.group}
                        </p>
                      ) : null}
                      <button
                        type="button"
                        id={`palette-option-${i}`}
                        role="option"
                        aria-selected={i === active}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => {
                          setActive(i)
                          playTick()
                          action.run()
                        }}
                        className={cn(
                          'flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition-colors duration-150',
                          i === active ? 'bg-accent/15 text-ink' : 'text-ink/85',
                        )}
                      >
                        <Icon size={17} className="shrink-0 text-accent" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{action.label}</span>
                        {searching ? (
                          <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-muted">
                            {action.group}
                          </span>
                        ) : null}
                        {action.hint ? (
                          <kbd className="shrink-0 rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">
                            {action.hint}
                          </kbd>
                        ) : null}
                        {i === active ? (
                          <CornerDownLeft size={15} className="shrink-0 text-accent" aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  )
                })
              )}
            </ul>

            <div className="flex items-center gap-4 border-t border-line px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-muted" aria-hidden="true">
              <span>↑↓ Navigate</span>
              <span>↵ Run</span>
              <span>Esc Close</span>
              <span className="ml-auto">{results.length} commands</span>
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  )
}
