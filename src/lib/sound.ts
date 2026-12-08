import { useUIStore } from '../store/useUIStore'

/**
 * Optional UI sound (spec §6.4): tiny WebAudio ticks/whooshes, OFF by
 * default, never autoplaying. The AudioContext is created lazily on
 * the first user gesture after sound is enabled (the nav toggle), and
 * every play call re-checks the store flag so disabling is instant.
 */

let ctx: AudioContext | null = null

function ensureContext(): AudioContext | null {
  if (ctx) return ctx
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    return ctx
  } catch {
    return null
  }
}

/** Call from the sound toggle's click handler (a user gesture). */
export function initAudio(): void {
  const audio = ensureContext()
  if (audio && audio.state === 'suspended') {
    void audio.resume().catch(() => {
      /* stays silent — sound is decorative */
    })
  }
}

function tone(freqFrom: number, freqTo: number, duration: number, gainValue: number): void {
  if (!useUIStore.getState().soundOn) return
  const audio = ensureContext()
  if (!audio || audio.state !== 'running') return
  const now = audio.currentTime
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freqFrom, now)
  osc.frequency.exponentialRampToValueAtTime(Math.max(freqTo, 1), now + duration)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(gainValue, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
  osc.connect(gain)
  gain.connect(audio.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

/** Short UI tick for clicks (nav, buttons). */
export function playTick(): void {
  tone(880, 660, 0.07, 0.035)
}

/** Soft whoosh for overlays opening / theme switches. */
export function playWhoosh(): void {
  tone(320, 720, 0.18, 0.03)
}
