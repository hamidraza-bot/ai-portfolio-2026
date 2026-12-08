import type { Variants } from 'framer-motion'

/** Spec §7: default ease + spring used across the whole site. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
export const SPRING = { stiffness: 120, damping: 18 } as const

/** fadeDown — nav entrance: delay i*0.1, 0.5s. */
export const fadeDown = (i: number): Variants => ({
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: EASE },
  },
})

/** fadeUp — content entrance: delay i*0.12, 0.6s, whileInView once. */
export const fadeUp = (i: number): Variants => ({
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: EASE },
  },
})

export const VIEWPORT_ONCE = { once: true, amount: 0.3 } as const
