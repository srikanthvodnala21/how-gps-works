import { Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Lightbulb } from 'lucide-react'
import { COURSE } from '../course'
import { Narrator } from '../kit/Narrator'
import { Prose, Rich } from '../kit/Frame'
import { Quiz } from '../kit/Quiz'
import { progress, useProgress } from '../kit/progress'
import { NotFound } from './NotFound'

export function ChapterPage() {
  const { id } = useParams()
  const idx = COURSE.chapters.findIndex((c) => c.id === id)
  const ch = COURSE.chapters[idx]
  const prog = useProgress()
  const [step, setStep] = useState(0)
  useEffect(() => {
    setStep(0)
    if (ch) {
      progress.visit(ch.id)
      document.title = `${ch.title} · ${COURSE.title}`
    }
  }, [ch])
  if (!ch) return <NotFound />
  const Scene = ch.scene
  const prev = COURSE.chapters[idx - 1]
  const next = COURSE.chapters[idx + 1]
  const done = !!prog.done[ch.id]
  return (
    <motion.article key={ch.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <span className="rounded-lg bg-accent/15 px-2 py-0.5 font-mono text-accent-2">Chapter {idx + 1} of {COURSE.chapters.length} · {ch.tag}</span>
          <span className="inline-flex items-center gap-1"><Clock size={13} /> {ch.minutes} min</span>
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{ch.title}</h1>
        <p className="mt-2 max-w-3xl text-lg text-muted">{ch.summary}</p>
      </div>

      <section className="card overflow-hidden" aria-label="Animated scene">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <h2 className="font-display text-sm font-semibold">{ch.sceneTitle}</h2>
          {ch.sceneHint && <p className="text-xs text-muted">{ch.sceneHint}</p>}
        </header>
        <Suspense fallback={<div className="h-96 animate-pulse bg-surface-2/40" />}>
          <Scene step={step} />
        </Suspense>
        <Narrator key={ch.id} steps={ch.steps} step={step} setStep={setStep} />
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div>
          <h2 className="font-display text-2xl font-semibold">Deep dive</h2>
          <Prose text={ch.deepDive} className="mt-2 text-[15.5px] text-ink/90" />
        </div>
        <aside className="card h-fit p-5">
          <div className="mb-3 flex items-center gap-2 font-display font-semibold"><Lightbulb size={17} className="text-warn" /> Key points</div>
          <ul className="space-y-2.5 text-sm text-muted">
            {ch.keyPoints.map((k, i) => (
              <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-2" /><span><Rich text={k} /></span></li>
            ))}
          </ul>
        </aside>
      </section>

      <section className="mt-10" id="quiz">
        <h2 className="mb-4 font-display text-2xl font-semibold">Check your understanding</h2>
        <Quiz key={ch.id} questions={ch.quiz} onFinish={(s, t) => progress.quiz(ch.id, s, t)} />
      </section>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <button type="button" onClick={() => progress.toggle(ch.id)} className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition ${done ? 'border-good/60 bg-good/10 text-good' : 'border-line hover:border-accent/60'}`}>
          {done ? <CheckCircle2 size={17} /> : <Circle size={17} />} {done ? 'Completed' : 'Mark as complete'}
        </button>
        <div className="flex gap-2">
          {prev && <Link to={`/chapter/${prev.id}`} className="inline-flex items-center gap-1.5 rounded-xl border border-line px-4 py-2 text-sm hover:border-accent/60"><ArrowLeft size={15} /> {prev.title}</Link>}
          {next && <Link to={`/chapter/${next.id}`} className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-4 py-2 text-sm font-medium text-white">{next.title} <ArrowRight size={15} /></Link>}
        </div>
      </div>
    </motion.article>
  )
}
