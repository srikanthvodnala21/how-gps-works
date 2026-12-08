import { useEffect, useRef } from 'react'
import { useInView, reducedMotion } from './anim'
import { usePalette, type Palette } from './theme'

export interface DrawArgs {
  ctx: CanvasRenderingContext2D
  w: number
  h: number
  t: number
  dt: number
  p: Palette
}

/**
 * A crisp, DPR-aware canvas. `draw` runs every frame while `animate` is true and the canvas is visible,
 * or once per change of `deps` when not animating.
 */
export function Canvas({
  draw, height = 360, animate = true, className = '', deps = [], aspect, label, onPointer,
}: {
  draw: (a: DrawArgs) => void
  height?: number
  animate?: boolean
  className?: string
  deps?: unknown[]
  aspect?: number
  label?: string
  onPointer?: (x: number, y: number, kind: 'down' | 'move' | 'up', w: number, h: number) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const visible = useInView(ref)
  const p = usePalette()
  const drawRef = useRef(draw)
  drawRef.current = draw
  const tRef = useRef(0)
  const dragging = useRef(false)

  useEffect(() => {
    const c = ref.current
    if (!c) return
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)) * (reducedMotion() ? 0.25 : 1)
      last = now
      if (animate) tRef.current += dt
      const w = c.clientWidth
      const h = c.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr)
        c.height = Math.round(h * dpr)
      }
      const ctx = c.getContext('2d')!
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      drawRef.current({ ctx, w, h, t: tRef.current, dt: animate ? dt : 0, p })
      if (animate && visible) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    const ro = new ResizeObserver(() => !animate && requestAnimationFrame(frame))
    ro.observe(c)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, visible, p, ...deps])

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top, r.width, r.height] as const
  }
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={`block w-full touch-none select-none ${className}`}
      style={aspect ? { aspectRatio: String(aspect) } : { height }}
      onPointerDown={onPointer ? (e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); const [x, y, w, h] = pos(e); onPointer(x, y, 'down', w, h) } : undefined}
      onPointerMove={onPointer ? (e) => { if (!dragging.current) return; const [x, y, w, h] = pos(e); onPointer(x, y, 'move', w, h) } : undefined}
      onPointerUp={onPointer ? (e) => { dragging.current = false; const [x, y, w, h] = pos(e); onPointer(x, y, 'up', w, h) } : undefined}
    />
  )
}

/** Rounded rectangle path helper. */
export function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

export function text(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size = 12, align: CanvasTextAlign = 'center', weight = 500) {
  ctx.fillStyle = color
  ctx.font = `${weight} ${size}px Inter, ui-sans-serif, system-ui, sans-serif`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(s, x, y)
}

export function mono(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, size = 11, align: CanvasTextAlign = 'center') {
  ctx.fillStyle = color
  ctx.font = `${size}px ui-monospace, "SF Mono", Menlo, monospace`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(s, x, y)
}

export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, width = 2, head = 8) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45))
  ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45))
  ctx.closePath()
  ctx.fill()
}

export function glowDot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save()
  ctx.shadowColor = color
  ctx.shadowBlur = r * 3
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

/** Point along a polyline at fraction f (0..1). */
export function along(pts: [number, number][], f: number): [number, number] {
  if (pts.length < 2) return pts[0]
  const seg: number[] = []
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])
    seg.push(d)
    total += d
  }
  let target = Math.min(1, Math.max(0, f)) * total
  for (let i = 0; i < seg.length; i++) {
    if (target <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? target / seg[i] : 0
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]
    }
    target -= seg[i]
  }
  return pts[pts.length - 1]
}
