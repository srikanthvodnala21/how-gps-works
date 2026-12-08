import { RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { Canvas, type DrawArgs } from './Canvas'
import { Button } from './controls'
import { useStepClock } from './anim'
import { drawSequence, type Actor, type Msg } from './sequence'

export type StepMsg = Msg & { s: number }

/**
 * A narrated sequence diagram. Messages tagged with earlier steps are shown already complete; the messages of
 * the current step animate in. If `only` returns true for a step, earlier messages are hidden (a fresh scene).
 */
export function SeqScene({
  step, actors, msgs, height = 430, per = 1.1, fresh = () => false, extra, footer, label,
}: {
  step: number
  actors: Actor[]
  msgs: StepMsg[]
  height?: number
  per?: number
  fresh?: (step: number) => boolean
  extra?: (a: DrawArgs & { lt: number; current: number }) => void
  footer?: ReactNode
  label: string
}) {
  const clock = useStepClock(step)
  // Find the first step of the current "scene" (fresh steps start a new diagram).
  let from = 0
  for (let s = step; s >= 0; s--) if (fresh(s)) { from = s; break }
  const visible = msgs.filter((m) => m.s >= from && m.s <= step)
  const firstNew = visible.findIndex((m) => m.s === step)
  // Shift time so messages from earlier steps are already complete when this step starts.
  const offset = firstNew < 0 ? per * visible.length + 1 : per * firstNew
  return (
    <div>
      <Canvas
        height={height}
        label={label}
        draw={(a) => {
          const lt = clock.local(a.t)
          const { current } = drawSequence(a.ctx, a.w, a.h, a.p, actors, visible, lt + offset, { per })
          extra?.({ ...a, lt, current })
        }}
      />
      <div className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3">
        <Button onClick={() => clock.restart()}><RotateCcw size={15} /> Replay this step</Button>
        {footer}
      </div>
    </div>
  )
}
