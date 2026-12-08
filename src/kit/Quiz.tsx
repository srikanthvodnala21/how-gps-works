import { useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import type { Question } from './types'
import { Rich } from './Frame'

export function Quiz({ questions, onFinish }: { questions: Question[]; onFinish?: (score: number, total: number) => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === questions[i].answer).length

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return
    const next = picked.map((p, i) => (i === qi ? oi : p))
    setPicked(next)
    if (next.every((p) => p !== null)) onFinish?.(next.filter((p, i) => p === questions[i].answer).length, questions.length)
  }

  return (
    <div className="space-y-4">
      {questions.map((q, qi) => {
        const p = picked[qi]
        return (
          <div key={qi} className={`card p-4 sm:p-5 ${p === null ? '' : p === q.answer ? 'border-good/50' : 'border-bad/50'}`}>
            <p className="mb-3 font-medium text-ink"><span className="mr-2 text-muted">{qi + 1}.</span><Rich text={q.q} /></p>
            <div role="radiogroup" aria-label={`Question ${qi + 1}`} className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o, oi) => {
                const isAns = oi === q.answer
                const state = p === null ? 'idle' : isAns ? 'right' : oi === p ? 'wrong' : 'off'
                return (
                  <button
                    key={oi}
                    type="button"
                    role="radio"
                    aria-checked={p === oi}
                    disabled={p !== null}
                    onClick={() => choose(qi, oi)}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                      state === 'idle' ? 'border-line hover:border-accent/60 hover:bg-surface-2/60' :
                      state === 'right' ? 'border-good/60 bg-good/10 text-ink' :
                      state === 'wrong' ? 'border-bad/60 bg-bad/10 text-ink' : 'border-line opacity-60'
                    }`}
                  >
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] ${state === 'right' ? 'border-good bg-good text-white' : state === 'wrong' ? 'border-bad bg-bad text-white' : 'border-line text-muted'}`}>
                      {state === 'right' ? <Check size={12} /> : state === 'wrong' ? <X size={12} /> : String.fromCharCode(65 + oi)}
                    </span>
                    <span><Rich text={o} /></span>
                  </button>
                )
              })}
            </div>
            {p !== null && (
              <p className="mt-3 text-sm text-muted" role="status">
                <b className={p === q.answer ? 'text-good' : 'text-bad'}>{p === q.answer ? 'Correct. ' : 'Not quite. '}</b>
                <Rich text={q.explain} />
              </p>
            )}
          </div>
        )
      })}
      <div className="flex items-center gap-4 text-sm text-muted">
        <span>Score: <b className="text-ink">{score} / {questions.length}</b> ({answered} answered)</span>
        {answered > 0 && (
          <button type="button" className="inline-flex items-center gap-1 hover:text-ink" onClick={() => setPicked(questions.map(() => null))}>
            <RotateCcw size={14} /> Try again
          </button>
        )}
      </div>
    </div>
  )
}
