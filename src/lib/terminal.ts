import { THEME_LABELS, THEME_ORDER, type ThemeName } from '../store/useUIStore'

/**
 * Pure parser for the terminal easter egg (spec §6.2). The Terminal
 * component executes the parsed command; parsing stays side-effect
 * free so it can be unit-tested under Node.
 */

export type TerminalCommandName =
  | 'help'
  | 'about'
  | 'skills'
  | 'projects'
  | 'theme'
  | 'contact'
  | 'clear'
  | 'sudo-hire-me'
  | 'empty'
  | 'unknown'

export interface ParsedCommand {
  name: TerminalCommandName
  /** Raw argument text after the command word ('' when none). */
  arg: string
  /** Normalized full input (trimmed, single-spaced, lowercased command). */
  normalized: string
}

export const TERMINAL_COMMANDS: { name: string; usage: string; blurb: string }[] = [
  { name: 'help', usage: 'help', blurb: 'List available commands' },
  { name: 'about', usage: 'about', blurb: 'Who is this?' },
  { name: 'skills', usage: 'skills', blurb: 'Top skills' },
  { name: 'projects', usage: 'projects', blurb: 'Shipped projects' },
  { name: 'theme', usage: 'theme <emerald|cyan|violet|amber>', blurb: 'Switch color theme' },
  { name: 'contact', usage: 'contact', blurb: 'Ways to get in touch' },
  { name: 'clear', usage: 'clear', blurb: 'Clear the terminal' },
  { name: 'sudo hire-me', usage: 'sudo hire-me', blurb: 'You know you want to' },
]

const THEME_ALIASES: Record<string, ThemeName> = {
  emerald: 'emerald',
  green: 'emerald',
  cyan: 'cyan',
  'cyber cyan': 'cyan',
  cyber: 'cyan',
  blue: 'cyan',
  violet: 'violet',
  purple: 'violet',
  amber: 'amber',
  orange: 'amber',
}

/** Resolve a free-form theme argument to a ThemeName, or null. */
export function resolveTheme(arg: string): ThemeName | null {
  const key = arg.trim().toLowerCase()
  if (!key) return null
  const direct = THEME_ALIASES[key]
  if (direct) return direct
  for (const theme of THEME_ORDER) {
    if (THEME_LABELS[theme].toLowerCase() === key) return theme
  }
  return null
}

export function parseTerminalCommand(raw: string): ParsedCommand {
  const normalized = raw.trim().replace(/\s+/g, ' ')
  if (!normalized) return { name: 'empty', arg: '', normalized }
  const lower = normalized.toLowerCase()
  if (lower === 'sudo hire-me' || lower === 'sudo hire me') {
    return { name: 'sudo-hire-me', arg: '', normalized }
  }
  const [head, ...rest] = lower.split(' ')
  const arg = rest.join(' ')
  switch (head) {
    case 'help':
    case 'about':
    case 'skills':
    case 'projects':
    case 'contact':
    case 'clear':
      return { name: head, arg, normalized }
    case 'theme':
      return { name: 'theme', arg, normalized }
    default:
      return { name: 'unknown', arg, normalized }
  }
}
