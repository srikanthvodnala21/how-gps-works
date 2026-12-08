import { useId, type ReactNode } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

export function Slider({
  label, value, min, max, step = 0.01, onChange, format, hint, unit,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  hint?: string
  unit?: string
}) {
  const id = useId()
  const fill = ((value - min) / (max - min)) * 100
  const shown = format ? format(value) : Number.isInteger(step) ? String(value) : value.toFixed(step < 0.1 ? 2 : 1)
  return (
    <div className="min-w-0" title={hint}>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
        <label htmlFor={id} className="text-muted">{label}</label>
        <output htmlFor={id} className="font-mono text-ink tabular-nums">{shown}{unit ? ` ${unit}` : ''}</output>
      </div>
      <input
        id={id}
        type="range"
        className="slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ ['--fill' as string]: `${fill}%` }}
        aria-valuetext={`${shown}${unit ? ' ' + unit : ''}`}
      />
    </div>
  )
}

export function Segmented<T extends string>({
  options, value, onChange, label, size = 'md',
}: {
  options: { value: T; label: ReactNode }[] | readonly T[]
  value: T
  onChange: (v: T) => void
  label?: string
  size?: 'sm' | 'md'
}) {
  const opts = (options as (T | { value: T; label: ReactNode })[]).map((o) =>
    typeof o === 'string' ? { value: o as T, label: o.charAt(0).toUpperCase() + o.slice(1) } : o,
  )
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-surface-2/60 p-1">
      {opts.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`rounded-lg font-medium transition ${size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'} ${
              active ? 'bg-accent text-white shadow' : 'text-muted hover:bg-surface hover:text-ink'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

export function Toggle({ label, checked, onChange }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex cursor-pointer select-none items-center gap-2 text-sm text-muted">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition ${checked ? 'bg-accent' : 'bg-surface-2 border border-line'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      <span>{label}</span>
    </label>
  )
}

export function Button({
  children, onClick, variant = 'secondary', className = '', disabled, title, type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  className?: string
  disabled?: boolean
  title?: string
  type?: 'button' | 'submit'
}) {
  const styles = {
    primary: 'bg-gradient-to-r from-accent to-accent-2 text-white shadow-lg shadow-accent/20 hover:brightness-110',
    secondary: 'border border-line bg-surface-2/70 text-ink hover:border-accent/60',
    ghost: 'text-muted hover:bg-surface-2 hover:text-ink',
  }[variant]
  return (
    <button
      type={type}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${className}`}
    >
      {children}
    </button>
  )
}

export function PlayPause({ playing, onToggle, onReset }: { playing: boolean; onToggle: () => void; onReset?: () => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="secondary" onClick={onToggle} title={playing ? 'Pause animation' : 'Play animation'}>
        {playing ? <Pause size={15} /> : <Play size={15} />}
        <span className="hidden sm:inline">{playing ? 'Pause' : 'Play'}</span>
      </Button>
      {onReset && (
        <Button variant="ghost" onClick={onReset} title="Restart animation">
          <RotateCcw size={15} />
        </Button>
      )}
    </div>
  )
}

/** A labelled numeric readout. */
export function Readout({ label, value, color, mono = true }: { label: ReactNode; value: ReactNode; color?: string; mono?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2">
      <div className="text-[11px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`mt-0.5 text-base text-ink ${mono ? 'font-mono tabular-nums' : ''}`} style={color ? { color } : undefined}>
        {value}
      </div>
    </div>
  )
}

/** Small coloured legend chip. */
export function Legend({ items }: { items: { label: ReactNode; color: string; dashed?: boolean }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {items.map((it, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span
            className="inline-block h-0.5 w-5 rounded"
            style={{ background: it.dashed ? `repeating-linear-gradient(90deg, ${it.color} 0 4px, transparent 4px 7px)` : it.color }}
          />
          {it.label}
        </span>
      ))}
    </div>
  )
}
