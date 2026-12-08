import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Check, Menu, Moon, Sun, X } from 'lucide-react'
import { COURSE } from '../course'
import { setTheme, useTheme } from '../kit/theme'
import { useProgress } from '../kit/progress'

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <defs>
        <linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--accent)" /><stop offset="1" stopColor="var(--accent-2)" /></linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#mk)" opacity="0.16" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="url(#mk)" strokeWidth="2.6" />
      <circle cx="16" cy="16" r="3" fill="url(#mk)" />
    </svg>
  )
}

function Ring({ value }: { value: number }) {
  const r = 11
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7 -rotate-90" aria-hidden="true">
      <circle cx="14" cy="14" r={r} fill="none" stroke="var(--border)" strokeWidth="3" />
      <circle cx="14" cy="14" r={r} fill="none" stroke="var(--accent-2)" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value)} style={{ transition: 'stroke-dashoffset .6s' }} />
    </svg>
  )
}

function ChapterNav({ onNavigate }: { onNavigate?: () => void }) {
  const prog = useProgress()
  return (
    <nav aria-label="Chapters" className="space-y-1">
      <NavLink to="/" end onClick={onNavigate} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? 'bg-accent/15 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'}`}>
        Overview
      </NavLink>
      <div className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-widest text-muted">Chapters</div>
      {COURSE.chapters.map((c, i) => (
        <NavLink
          key={c.id}
          to={`/chapter/${c.id}`}
          onClick={onNavigate}
          className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${isActive ? 'bg-accent/15 text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'}`}
        >
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg text-[11px] font-semibold ${prog.done[c.id] ? 'bg-good text-white' : 'bg-surface-2 text-muted'}`}>
            {prog.done[c.id] ? <Check size={13} /> : i + 1}
          </span>
          <span className="leading-snug">{c.title}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function Layout() {
  const theme = useTheme()
  const prog = useProgress()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const done = COURSE.chapters.filter((c) => prog.done[c.id]).length
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-3 focus:py-2 focus:text-white">Skip to content</a>
      <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-3 px-4">
          <button className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface-2 lg:hidden" onClick={() => setOpen(true)} aria-label="Open chapter menu">
            <Menu size={20} />
          </button>
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <Mark />
            <span className="truncate font-display font-semibold">{COURSE.title}</span>
          </Link>
          <div className="ml-auto flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm text-muted" title="Chapters completed">
              <Ring value={done / COURSE.chapters.length} />
              <span className="font-mono tabular-nums">{done}/{COURSE.chapters.length}</span>
            </div>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Chapter menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="scrollbar-thin absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-y-auto border-r border-line bg-elev p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display font-semibold">Chapters</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-xl text-muted hover:bg-surface-2"><X size={18} /></button>
            </div>
            <ChapterNav onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex">
        <aside className="scrollbar-thin sticky top-14 hidden h-[calc(100vh-3.5rem)] w-72 shrink-0 overflow-y-auto border-r border-line p-4 lg:block">
          <ChapterNav />
        </aside>
        <main id="main" className="min-w-0 flex-1">
          <Outlet />
          <footer className="border-t border-line px-6 py-8 text-center text-xs text-muted">
            <p>{COURSE.title} · a free, open-source interactive course · progress is saved only in this browser</p>
            {COURSE.disclaimer && <p className="mx-auto mt-2 max-w-2xl">{COURSE.disclaimer}</p>}
          </footer>
        </main>
      </div>
    </div>
  )
}
