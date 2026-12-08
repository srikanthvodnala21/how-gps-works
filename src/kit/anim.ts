import { useEffect, useRef, useState, type RefObject } from 'react'

export const reducedMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** True while the element is (nearly) on screen. Used to pause animations that nobody can see. */
export function useInView(ref: RefObject<Element | null>) {
  const [v, setV] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return v
}

/**
 * Animation clock in seconds. Runs while `playing` is true and the referenced element is visible.
 * With reduced motion it still advances, at a quarter of the speed, so the scenes keep working.
 */
export function useClock(playing = true, ref?: RefObject<Element | null>, speed = 1) {
  const [t, setT] = useState(0)
  const tRef = useRef(0)
  const fallback = useRef<Element | null>(null)
  const visible = useInView(ref ?? fallback)
  useEffect(() => {
    if (!playing || !visible) return
    let raf = 0
    let last = performance.now()
    const k = reducedMotion() ? 0.25 : 1
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000))
      last = now
      tRef.current += dt * speed * k
      setT(tRef.current)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, visible, speed])
  const reset = () => {
    tRef.current = 0
    setT(0)
  }
  return { t, reset }
}

/** Seeded pseudo-random generator (mulberry32) so scenes look the same on every visit. */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
/** 0→1 progress of `t` within [a, b], eased. */
export const phase = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a), 0, 1))

/**
 * Time since the narration step last changed (or since `restart()`), measured on a scene's own clock `t`.
 * Lets a scene replay its animation from the start whenever the learner moves to another step.
 */
export function useStepClock(step: number) {
  const r = useRef({ step: -1, t0: 0, reset: false })
  return {
    local(t: number) {
      const s = r.current
      if (s.step !== step || s.reset) {
        s.step = step
        s.t0 = t
        s.reset = false
      }
      return t - s.t0
    },
    restart() {
      r.current.reset = true
    },
  }
}
