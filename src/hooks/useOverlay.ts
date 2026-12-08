import { useEffect, type RefObject } from 'react'
import { getLenis } from '../lib/scroll'

interface OverlayOptions {
  /** Lock body scroll + stop Lenis while open (modals). Default true. */
  lockScroll?: boolean
  /** Trap Tab focus inside the panel. Default true. */
  trapFocus?: boolean
  /** Close on Escape. Default true. */
  closeOnEscape?: boolean
  /** Element to focus on open; falls back to the first focusable. */
  initialFocusRef?: RefObject<HTMLElement | null>
  /** Selector (within the panel) to focus on open — wins over the ref. */
  initialFocusSelector?: string
}

const FOCUSABLE =
  'a[href], button:not([disabled]):not([data-backdrop]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * Shared overlay behaviour for Phase 7 dialogs (palette, terminal,
 * chat panel): scroll lock (same Lenis-stop + overflow pattern as the
 * Phase 5 case study), Escape-to-close, Tab focus trap, initial
 * focus, and focus return to the element that opened the overlay.
 */
export function useOverlay(
  open: boolean,
  onClose: () => void,
  panelRef: RefObject<HTMLElement | null>,
  options: OverlayOptions = {},
): void {
  const {
    lockScroll = true,
    trapFocus = true,
    closeOnEscape = true,
    initialFocusRef,
    initialFocusSelector,
  } = options

  useEffect(() => {
    if (!open) return
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const lenis = lockScroll ? getLenis() : null
    lenis?.stop()
    if (lockScroll) document.body.style.overflow = 'hidden'

    const focusTarget =
      (initialFocusSelector
        ? panelRef.current?.querySelector<HTMLElement>(initialFocusSelector)
        : null) ??
      initialFocusRef?.current ??
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)
    // Wait a frame so entrance animations have mounted the panel.
    const raf = requestAnimationFrame(() => focusTarget?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (closeOnEscape && event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (!trapFocus || event.key !== 'Tab' || !panelRef.current) return
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown, true)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKeyDown, true)
      lenis?.start()
      if (lockScroll) document.body.style.overflow = ''
      previouslyFocused?.focus()
    }
  }, [open, onClose, panelRef, lockScroll, trapFocus, closeOnEscape, initialFocusRef, initialFocusSelector])
}
