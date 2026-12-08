import { Suspense, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, Check, Clock, PlayCircle } from 'lucide-react'
import { COURSE } from '../course'
import { useProgress } from '../kit/progress'

function splitTitle(title: string, hl: string) {
  const i = title.indexOf(hl)
  if (!hl || i < 0) return <>{title}</>
  return <>{title.slice(0, i)}<span className="text-gradient">{hl}</span>{title.slice(i + hl.length)}</>
}

export function Home() {
  const prog = useProgress()
  const Hero = COURSE.heroScene
  useEffect(() => {
    document.title = COURSE.title
  }, [])
  const resume = prog.last ? COURSE.chapters.find((c) => c.id === prog.last) : undefined
  const first = COURSE.chapters[0]
  const minutes = COURSE.chapters.reduce((s, c) => s + c.minutes, 0)
  return (
    <div>
      <section className="relative overflow-hidden border-b border-line">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 sm:py-16 lg:grid-cols-[1fr_1.1fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-xs text-muted">
              Free · interactive · animation-first
            </div>
            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl">{splitTitle(COURSE.title, COURSE.highlight)}</h1>
            <p className="mt-4 text-lg text-ink/90">{COURSE.tagline}</p>
            <p className="mt-3 text-muted">{COURSE.intro}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={`/chapter/${(resume ?? first).id}`} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-3 font-medium text-white shadow-xl shadow-accent/25">
                <PlayCircle size={18} /> {resume ? `Continue: ${resume.title}` : 'Start the course'}
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              <span><b className="text-ink">{COURSE.chapters.length}</b> animated chapters</span>
              <span><b className="text-ink">~{minutes}</b> minutes</span>
              {COURSE.facts.map((f) => <span key={f.label}><b className="text-ink">{f.value}</b> {f.label}</span>)}
            </div>
          </motion.div>
          <motion.figure initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="card overflow-hidden">
            <Suspense fallback={<div className="h-80 animate-pulse bg-surface-2/40" />}>
              <Hero step={0} />
            </Suspense>
            <figcaption className="border-t border-line px-4 py-3 text-xs text-muted">{COURSE.heroCaption}</figcaption>
          </motion.figure>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-2">The journey</div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight">Every chapter is a living animation</h2>
        <p className="mt-2 max-w-2xl text-muted">Press auto-play and watch each idea unfold step by step, then take the controls and experiment. A three-question check closes every chapter.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COURSE.chapters.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}>
              <Link to={`/chapter/${c.id}`} className="card group flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-accent/60">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-accent/15 px-2 py-0.5 font-mono text-xs text-accent-2">{String(i + 1).padStart(2, '0')} · {c.tag}</span>
                  {prog.done[c.id] && <span className="inline-flex items-center gap-1 text-xs text-good"><Check size={13} /> done</span>}
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold leading-snug">{c.title}</h3>
                <p className="mt-1.5 flex-1 text-sm text-muted">{c.summary}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1"><Clock size={13} /> {c.minutes} min</span>
                  <span className="inline-flex items-center gap-1 text-accent-2 opacity-0 transition group-hover:opacity-100">Open <ArrowRight size={13} /></span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
