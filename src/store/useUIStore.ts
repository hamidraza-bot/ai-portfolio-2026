import { create } from 'zustand'

export type ThemeName = 'emerald' | 'cyan' | 'violet' | 'amber'

export const THEME_ORDER: ThemeName[] = ['emerald', 'cyan', 'violet', 'amber']

export const THEME_LABELS: Record<ThemeName, string> = {
  emerald: 'Emerald',
  cyan: 'Cyber Cyan',
  violet: 'Violet',
  amber: 'Amber',
}

const THEME_KEY = 'portfolio-theme'
const MOTION_KEY = 'portfolio-motion-override'
const LOW_POWER_KEY = 'portfolio-low-power'
const SOUND_KEY = 'portfolio-sound'

function readFlag(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeFlag(key: string, value: boolean): void {
  try {
    window.localStorage.setItem(key, value ? '1' : '0')
  } catch {
    /* persistence is best-effort */
  }
}

function readInitialTheme(): ThemeName {
  try {
    const saved = window.localStorage.getItem(THEME_KEY)
    if (saved === 'cyan' || saved === 'violet' || saved === 'amber' || saved === 'emerald') {
      return saved
    }
  } catch {
    /* storage unavailable — fall through to default */
  }
  return 'emerald'
}

function readReducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

interface UIState {
  theme: ThemeName
  menuOpen: boolean
  /** Effective reduced-motion flag read across the site: OS setting OR user override. */
  reducedMotion: boolean
  /** Raw OS `prefers-reduced-motion` value (synced by App). */
  osReducedMotion: boolean
  /** User's footer toggle (spec §6.5), persisted. */
  motionOverride: boolean
  /** Low-power mode (spec §6.5): gates the background video + WebGL field. */
  lowPower: boolean
  /** UI sound (spec §6.4) — off by default, persisted. */
  soundOn: boolean
  activeSection: string
  /** True once the preloader has finished (or was skipped). Gates hero choreography. */
  booted: boolean
  /** Phase 7 overlays. */
  paletteOpen: boolean
  terminalOpen: boolean
  chatOpen: boolean
  matrixOn: boolean
  setTheme: (theme: ThemeName) => void
  cycleTheme: () => void
  setMenuOpen: (open: boolean) => void
  setReducedMotion: (value: boolean) => void
  setMotionOverride: (value: boolean) => void
  setLowPower: (value: boolean) => void
  setSoundOn: (value: boolean) => void
  setActiveSection: (id: string) => void
  setBooted: (value: boolean) => void
  setPaletteOpen: (open: boolean) => void
  setTerminalOpen: (open: boolean) => void
  setChatOpen: (open: boolean) => void
  setMatrixOn: (on: boolean) => void
}

const initialOsReduced = typeof window === 'undefined' ? false : readReducedMotion()
const initialOverride = typeof window === 'undefined' ? false : readFlag(MOTION_KEY)

export const useUIStore = create<UIState>((set, get) => ({
  theme: typeof window === 'undefined' ? 'emerald' : readInitialTheme(),
  menuOpen: false,
  osReducedMotion: initialOsReduced,
  motionOverride: initialOverride,
  reducedMotion: initialOsReduced || initialOverride,
  lowPower: typeof window === 'undefined' ? false : readFlag(LOW_POWER_KEY),
  soundOn: typeof window === 'undefined' ? false : readFlag(SOUND_KEY),
  activeSection: 'hero',
  booted: false,
  paletteOpen: false,
  terminalOpen: false,
  chatOpen: false,
  matrixOn: false,

  setTheme: (theme) => {
    document.documentElement.dataset.theme = theme
    try {
      window.localStorage.setItem(THEME_KEY, theme)
    } catch {
      /* persistence is best-effort */
    }
    set({ theme })
  },

  cycleTheme: () => {
    const idx = THEME_ORDER.indexOf(get().theme)
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length]
    get().setTheme(next)
  },

  setMenuOpen: (open) => set({ menuOpen: open }),
  setReducedMotion: (value) =>
    set({ osReducedMotion: value, reducedMotion: value || get().motionOverride }),
  setMotionOverride: (value) => {
    writeFlag(MOTION_KEY, value)
    set({ motionOverride: value, reducedMotion: get().osReducedMotion || value })
  },
  setLowPower: (value) => {
    writeFlag(LOW_POWER_KEY, value)
    set({ lowPower: value })
  },
  setSoundOn: (value) => {
    writeFlag(SOUND_KEY, value)
    set({ soundOn: value })
  },
  setActiveSection: (id) => set({ activeSection: id }),
  setBooted: (value) => set({ booted: value }),
  setPaletteOpen: (open) => set({ paletteOpen: open }),
  setTerminalOpen: (open) => set({ terminalOpen: open }),
  setChatOpen: (open) => set({ chatOpen: open }),
  setMatrixOn: (on) => set({ matrixOn: on }),
}))
