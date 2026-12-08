import { Volume2, VolumeX } from 'lucide-react'
import { initAudio, playTick } from '../lib/sound'
import { cn } from '../lib/utils'
import { useUIStore } from '../store/useUIStore'

/**
 * UI-sound toggle (spec §6.4): off by default, persisted. Enabling
 * initializes the AudioContext inside the click gesture — audio
 * never autoplays.
 */
export function SoundToggle() {
  const soundOn = useUIStore((s) => s.soundOn)
  const setSoundOn = useUIStore((s) => s.setSoundOn)

  const onToggle = () => {
    if (!soundOn) {
      initAudio()
      setSoundOn(true)
      // Confirm audibly once the flag flips (next tick of the event loop).
      window.setTimeout(playTick, 30)
    } else {
      setSoundOn(false)
    }
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Turn UI sound off' : 'Turn UI sound on'}
      title={soundOn ? 'UI sound on' : 'UI sound off'}
      className={cn(
        'glass grid h-11 w-11 place-items-center rounded-full transition-colors duration-200',
        soundOn ? 'text-accent' : 'text-muted hover:text-accent',
      )}
    >
      {soundOn ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
    </button>
  )
}
