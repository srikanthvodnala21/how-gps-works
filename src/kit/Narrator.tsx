import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { Step } from './types'
import { Rich } from './Frame'

const STEP_SECONDS = 9

/** The guided walkthrough under each scene. Auto-advances while playing; each step re-poses the scene. */
export function Narrator({ steps, step, setStep }: { steps: Step[]; step: number; setStep: (n: number) => void }) {
  const [auto, setAuto] = useState(false)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => setTick((k) => k + 1), 100)
    return () => clearInterval(id)
  }, [auto])
  useEffect(() => {
    if (!auto || tick < STEP_SECONDS * 10) return
    setTick(0)
    if (step < steps.length - 1) setStep(step + 1)
    else setAuto(false)
  }, [tick, auto, step, steps.length, setStep])
  const go = (n: number) => {
    setTick(0)
    setStep(Math.max(0, Math.min(steps.length - 1, n)))
  }
  const s = steps[step]
  return (
    <div className="border-t border-line">
      <div className="flex gap-1 px-4 pt-3" role="tablist" aria-label="Walkthrough steps">
        {steps.map((st, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === step}
            aria-label={`Step ${i + 1}: ${st.title}`}
            onClick={() => go(i)}
            className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
          >
            <span
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-accent to-accent-2 transition-[width] duration-100"
              style={{ width: i < step ? '100%' : i === step ? (auto ? `${Math.min(100, (tick / (STEP_SECONDS * 10)) * 100)}%` : '100%') : '0%' }}
            />
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-start">
        <div className="min-h-[5.5rem] flex-1" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
              <div className="text-xs font-semibold uppercase tracking-wider text-accent-2">Step {step + 1} of {steps.length}</div>
              <h4 className="mt-1 font-display text-lg font-semibold text-ink">{s.title}</h4>
              <p className="mt-1 leading-relaxed text-muted"><Rich text={s.body} /></p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step" className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted transition hover:text-ink disabled:opacity-30">
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => { if (!auto && step === steps.length - 1) go(0); setAuto(!auto); setTick(0) }}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-3 text-sm font-medium text-white shadow-lg shadow-accent/20"
          >
            {auto ? <Pause size={15} /> : <Play size={15} />} {auto ? 'Pause' : 'Auto-play'}
          </button>
          <button type="button" onClick={() => go(step + 1)} disabled={step === steps.length - 1} aria-label="Next step" className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted transition hover:text-ink disabled:opacity-30">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
