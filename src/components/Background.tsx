import { m, useScroll, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useUIStore } from '../store/useUIStore'
import { ParticleField } from './ParticleField'

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260517_222138_3e3205be-3364-417b-a64a-bfe087acbec4.mp4'

/**
 * Background system (spec §3.8): spec video (muted/loop/autoplay,
 * preload=metadata) under a bg-black/75 overlay + themed radial glow,
 * a perspective grid floor, and the drifting particle network on top.
 * If the video errors — or under reduced motion — it unmounts and the
 * particles become the primary backdrop. Video pauses while hidden.
 */
export function Background() {
  const reducedMotion = useUIStore((s) => s.reducedMotion)
  const lowPower = useUIStore((s) => s.lowPower)
  const [videoOk, setVideoOk] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)
  const { scrollYProgress } = useScroll()
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 140])
  const glowY2 = useTransform(scrollYProgress, [0, 1], [0, -100])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onVisibility = () => {
      if (document.hidden) {
        video.pause()
      } else {
        void video.play().catch(() => {
          /* autoplay refusal — poster-less fallback stays readable */
        })
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [videoOk, reducedMotion])

  // Low-power mode (Phase 7, spec §6.5) also gates the video.
  const showVideo = videoOk && !reducedMotion && !lowPower

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-bg" aria-hidden="true">
      {showVideo ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          src={VIDEO_SRC}
          muted
          loop
          autoPlay
          playsInline
          preload="metadata"
          poster="/images/video-poster.jpg"
          onError={() => setVideoOk(false)}
        />
      ) : null}
      <div className="absolute inset-0 bg-black/75" />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, rgb(var(--accent-rgb) / 0.14), transparent 70%)',
        }}
      />
      <m.div
        className="absolute -left-40 top-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
        style={{ y: reducedMotion ? 0 : glowY }}
      />
      <m.div
        className="absolute -right-32 top-64 h-80 w-80 rounded-full bg-accent2/10 blur-3xl"
        style={{ y: reducedMotion ? 0 : glowY2 }}
      />
      <div className="grid-floor absolute inset-x-0 bottom-0 h-[42svh]" />
      <ParticleField />
    </div>
  )
}
