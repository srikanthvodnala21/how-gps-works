import type { Palette } from './theme'
import { rrect, text, glowDot } from './Canvas'

export interface Actor {
  name: string
  sub?: string
}
export interface Msg {
  from: number
  to: number
  label: string
  /** Theme colour key or CSS colour. */
  color?: string
  /** The message is lost on the way (drawn with a red cross half-way). */
  lost?: boolean
  /** A note drawn next to an actor instead of an arrow (from === to). */
  note?: boolean
  /** Extra pause before this message, seconds. */
  wait?: number
}

/**
 * Animated sequence diagram: actors across the top, lifelines down, messages appear one by one with a travelling dot.
 * `lt` is the local time since the animation (re)started. Returns the index of the message currently in flight.
 */
export function drawSequence(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  p: Palette,
  actors: Actor[],
  msgs: Msg[],
  lt: number,
  { top = 14, per = 1.1, highlight = -1, x0 = 0, x1 = w }: { top?: number; per?: number; highlight?: number; x0?: number; x1?: number } = {},
) {
  const col = (c?: string) => (c ? ((p as unknown as Record<string, string>)[c] ?? c) : p.accent2)
  const n = actors.length
  const span = x1 - x0
  const ax = (i: number) => x0 + span * ((i + 0.5) / n)
  const boxW = Math.min(150, span / n - 14)
  // actors
  actors.forEach((a, i) => {
    const x = ax(i)
    ctx.fillStyle = p.surface2
    ctx.strokeStyle = i === highlight ? p.accent2 : p.accent
    ctx.lineWidth = 1.5
    rrect(ctx, x - boxW / 2, top, boxW, a.sub ? 40 : 30, 9)
    ctx.fill()
    ctx.stroke()
    text(ctx, a.name, x, top + (a.sub ? 14 : 15), p.text, 12, 'center', 650)
    if (a.sub) text(ctx, a.sub, x, top + 29, p.muted, 10)
    ctx.strokeStyle = p.border
    ctx.setLineDash([3, 5])
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(x, top + (a.sub ? 40 : 30))
    ctx.lineTo(x, h - 6)
    ctx.stroke()
    ctx.setLineDash([])
  })
  const y0 = top + 62
  const rowH = Math.min(40, (h - y0 - 12) / Math.max(1, msgs.length))
  // schedule
  let start = 0.3
  const times = msgs.map((m) => {
    start += m.wait ?? 0
    const s = start
    start += per
    return s
  })
  let current = -1
  msgs.forEach((m, i) => {
    const s = times[i]
    if (lt < s) return
    const f = Math.min(1, (lt - s) / (per * 0.8))
    if (f < 1) current = i
    const y = y0 + i * rowH
    const c = col(m.color)
    if (m.note || m.from === m.to) {
      const x = ax(m.from)
      ctx.globalAlpha = Math.min(1, f * 2)
      ctx.font = '500 11px Inter, ui-sans-serif, system-ui, sans-serif'
      const tw = ctx.measureText(m.label).width + 16
      const right = m.from < n - 1 || n === 1
      const bx = right ? x + 8 : x - 8 - tw
      ctx.fillStyle = p.surface
      ctx.strokeStyle = c
      ctx.lineWidth = 1.2
      rrect(ctx, bx, y - 10, tw, 20, 6)
      ctx.fill()
      ctx.stroke()
      text(ctx, m.label, bx + tw / 2, y, c, 11)
      ctx.globalAlpha = 1
      return
    }
    const xa = ax(m.from)
    const xb = ax(m.to)
    const end = m.lost ? 0.55 : 1
    const xe = xa + (xb - xa) * Math.min(f, end)
    ctx.strokeStyle = c
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(xa, y)
    ctx.lineTo(xe, y)
    ctx.stroke()
    if (f >= 1 && !m.lost) {
      const d = Math.sign(xb - xa)
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.moveTo(xb, y)
      ctx.lineTo(xb - d * 8, y - 4.5)
      ctx.lineTo(xb - d * 8, y + 4.5)
      ctx.closePath()
      ctx.fill()
    }
    if (m.lost && f >= end) {
      ctx.strokeStyle = p.bad
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.moveTo(xe - 6, y - 6)
      ctx.lineTo(xe + 6, y + 6)
      ctx.moveTo(xe + 6, y - 6)
      ctx.lineTo(xe - 6, y + 6)
      ctx.stroke()
    }
    if (f < 1 && !(m.lost && f >= end)) glowDot(ctx, xe, y, 5, c)
    ctx.globalAlpha = Math.min(1, f * 2.5)
    ctx.font = '500 11px Inter, ui-sans-serif, system-ui, sans-serif'
    const tw = ctx.measureText(m.label).width + 10
    const mx = (xa + xb) / 2
    ctx.fillStyle = p.bg
    ctx.globalAlpha *= 0.85
    rrect(ctx, mx - tw / 2, y - 18, tw, 15, 4)
    ctx.fill()
    ctx.globalAlpha = Math.min(1, f * 2.5)
    text(ctx, m.label, mx, y - 10.5, m.lost ? p.bad : p.text, 11)
    ctx.globalAlpha = 1
  })
  return { current, end: start + 0.6 }
}
