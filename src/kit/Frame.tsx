import type { ReactNode } from 'react'

/** Card around an interactive scene: title bar, stage, optional controls and caption. */
export function Frame({
  title, subtitle, actions, children, controls, footer, className = '', flush = false,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  children: ReactNode
  controls?: ReactNode
  footer?: ReactNode
  className?: string
  flush?: boolean
}) {
  return (
    <section className={`card overflow-hidden ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="min-w-0">
            {title && <h3 className="font-display text-sm font-semibold text-ink">{title}</h3>}
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={flush ? '' : 'p-3 sm:p-4'}>{children}</div>
      {controls && <div className="grid gap-x-6 gap-y-4 border-t border-line px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">{controls}</div>}
      {footer && <div className="border-t border-line px-4 py-3 text-sm text-muted">{footer}</div>}
    </section>
  )
}

/** Inline formatter: **bold** and `code`. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = []
  const re = /\*\*([^*]+)\*\*|`([^`]+)`/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(m[1] ? <strong key={i++}>{m[1]}</strong> : <code key={i++}>{m[2]}</code>)
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return <>{out}</>
}

/** Paragraphs separated by blank lines. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`prose-x ${className}`}>
      {text.trim().split(/\n\s*\n/).map((p, i) => <p key={i}><Rich text={p.replace(/\s*\n\s*/g, ' ')} /></p>)}
    </div>
  )
}
