import { useRef, useState } from 'react'
import { Canvas, text, mono, glowDot } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, solve2D } from '../gps'

const MODES = ['one', 'two', 'three', 'spheres', 'bias', 'solve'] as const
/** satellite positions in a 0..100 × 0..60 "map" (km, schematic) */
const SATS: [number, number][] = [[10, 48], [90, 36], [50, 6], [8, 10]]

export default function Trilateration({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'one'
  const [rx, setRx] = useState<[number, number]>([46, 30])
  const [bias, setBias] = useState(9)
  const geo = useRef({ s: 1, ox: 0, oy: 0 })

  const n = mode === 'one' ? 1 : mode === 'two' ? 2 : mode === 'solve' ? 4 : 3

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, rx[0], rx[1], bias]}
        label="Trilateration: distance from one, two and three satellites, intersecting spheres, the effect of a receiver clock error and solving for position and clock together"
        onPointer={(x, y, kind) => {
          if (mode === 'spheres') return
          if (kind === 'up') return
          const { s, ox, oy } = geo.current
          const mx = Math.max(2, Math.min(98, (x - ox) / s))
          const my = Math.max(2, Math.min(58, (y - oy) / s))
          setRx([mx, my])
          clock.restart()
        }}
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'spheres') {
            const cx = w * 0.3
            const cy = h * 0.74
            const R = Math.min(h * 0.2, w * 0.13)
            ctx.fillStyle = '#1e3a8a'
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.fill()
            text(ctx, 'Earth', cx, cy + 6, '#ffffff', 12, 'center', 700)
            const pt: [number, number] = [cx, cy - R]
            const ghost: [number, number] = [cx, cy - R - 2.3 * R]
            const my = (pt[1] + ghost[1]) / 2
            const centers: [number, number, string][] = [[cx - 1.5 * R, my, p.c1], [cx + 1.6 * R, my, p.c2]]
            centers.forEach(([x, y, col], i) => {
              const f = Math.min(1, Math.max(0, (lt - i * 0.6) / 1))
              const r = Math.hypot(x - pt[0], y - pt[1]) * f
              ctx.fillStyle = alpha(col, 0.06)
              ctx.strokeStyle = alpha(col, 0.8)
              ctx.lineWidth = 1.5
              ctx.beginPath()
              ctx.arc(x, y, r, 0, Math.PI * 2)
              ctx.fill()
              ctx.stroke()
              glowDot(ctx, x, y, 5, col)
              text(ctx, `sat ${i + 1}`, x, y - 12, col, 11, 'center', 750)
            })
            if (lt > 1.8) {
              glowDot(ctx, pt[0], pt[1], 7, p.good)
              text(ctx, 'you (on the surface)', pt[0] + 12, pt[1] + 14, p.good, 11.5, 'left', 750)
              glowDot(ctx, ghost[0], ghost[1], 6, p.muted)
              text(ctx, 'other solution: far out in space, rejected', ghost[0] + 12, ghost[1] - 10, p.muted, 11, 'left', 650)
            }
            const tx = w * 0.62
            text(ctx, 'In 3-D, distances are spheres', tx, 60, p.text, 15, 'left', 750)
            ;['One satellite: you are somewhere on a sphere.', 'Two: on the circle where two spheres meet', '(seen edge-on here as two points).', 'Three: at one of two points.', '', 'One of those points is usually far out in', 'space or moving impossibly fast, so it is', 'discarded, leaving your position.', '', 'But this assumes the receiver knows the', 'exact time. It doesn’t: see the next steps.'].forEach((l, i) => text(ctx, l, tx, 94 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          const s = Math.min((w - 40) / 100, (h - 70) / 60)
          const ox = (w - 100 * s) / 2
          const oy = 20
          geo.current = { s, ox, oy }
          const X = (v: number) => ox + v * s
          const Y = (v: number) => oy + v * s
          ctx.strokeStyle = alpha(p.grid, 0.8)
          ctx.lineWidth = 1
          for (let gx = 0; gx <= 100; gx += 10) {
            ctx.beginPath()
            ctx.moveTo(X(gx), Y(0))
            ctx.lineTo(X(gx), Y(60))
            ctx.stroke()
          }
          for (let gy = 0; gy <= 60; gy += 10) {
            ctx.beginPath()
            ctx.moveTo(X(0), Y(gy))
            ctx.lineTo(X(100), Y(gy))
            ctx.stroke()
          }
          const cols = [p.c1, p.c2, p.c3, p.c4]
          const b = mode === 'bias' ? bias : mode === 'solve' ? bias : 0
          const ranges = SATS.map(([sx, sy]) => Math.hypot(rx[0] - sx, rx[1] - sy))
          for (let i = 0; i < n; i++) {
            const [sx, sy] = SATS[i]
            const f = mode === 'solve' ? 1 : Math.min(1, Math.max(0, (lt - i * 0.5) / 0.9))
            const r = (ranges[i] + b) * f
            if (b > 0) {
              ctx.strokeStyle = alpha(cols[i], 0.35)
              ctx.setLineDash([4, 4])
              ctx.beginPath()
              ctx.arc(X(sx), Y(sy), ranges[i] * s, 0, Math.PI * 2)
              ctx.stroke()
              ctx.setLineDash([])
            }
            ctx.strokeStyle = cols[i]
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(X(sx), Y(sy), r * s, 0, Math.PI * 2)
            ctx.stroke()
            glowDot(ctx, X(sx), Y(sy), 6, cols[i])
            text(ctx, `sat ${i + 1}`, X(sx), Y(sy) - 14, cols[i], 11, 'center', 750)
            if (mode !== 'solve') mono(ctx, `${(ranges[i] + b).toFixed(1)} km`, X(sx), Y(sy) + 18, cols[i], 10.5)
          }
          const truthVisible = mode !== 'one' || lt > 1.5
          if (truthVisible) {
            ctx.strokeStyle = p.text
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(X(rx[0]) - 7, Y(rx[1]))
            ctx.lineTo(X(rx[0]) + 7, Y(rx[1]))
            ctx.moveTo(X(rx[0]), Y(rx[1]) - 7)
            ctx.lineTo(X(rx[0]), Y(rx[1]) + 7)
            ctx.stroke()
          }
          let msg = ''
          let col = p.muted
          if (mode === 'one') msg = 'One distance: you could be anywhere on this circle. Drag the cross to move the receiver.'
          if (mode === 'two') {
            msg = 'Two distances: the circles cross at two points. Still ambiguous.'
            const [a, c] = [SATS[0], SATS[1]]
            const d = Math.hypot(c[0] - a[0], c[1] - a[1])
            const r0 = ranges[0]
            const r1 = ranges[1]
            const aa = (r0 * r0 - r1 * r1 + d * d) / (2 * d)
            const hh = Math.sqrt(Math.max(0, r0 * r0 - aa * aa))
            const mx = a[0] + (aa * (c[0] - a[0])) / d
            const my = a[1] + (aa * (c[1] - a[1])) / d
            if (lt > 1.5) {
              glowDot(ctx, X(mx + (hh * (c[1] - a[1])) / d), Y(my - (hh * (c[0] - a[0])) / d), 6, p.warn)
              glowDot(ctx, X(mx - (hh * (c[1] - a[1])) / d), Y(my + (hh * (c[0] - a[0])) / d), 6, p.warn)
            }
          }
          if (mode === 'three') {
            msg = 'Three distances meet at exactly one point: your position. Drag it anywhere.'
            col = p.good
            if (lt > 1.8) glowDot(ctx, X(rx[0]), Y(rx[1]), 8, p.good)
          }
          if (mode === 'bias') {
            msg = `The receiver clock is ${bias} km-worth (${((bias / 299792.458) * 1e6).toFixed(0)} µs) late: every range is too long by the same amount, and the circles no longer meet.`
            col = bias ? p.bad : p.good
          }
          if (mode === 'solve') {
            const pr = SATS.map((_, i) => ranges[i] + bias)
            const hist = solve2D(SATS, pr, [50, 30, 0], 6)
            const k = Math.min(hist.length - 1, Math.floor(lt / 0.8))
            ctx.strokeStyle = p.warn
            ctx.lineWidth = 1.5
            ctx.beginPath()
            hist.slice(0, k + 1).forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))))
            ctx.stroke()
            hist.slice(0, k + 1).forEach(([x, y], i) => glowDot(ctx, X(x), Y(y), i === k ? 7 : 3, i === k ? p.good : p.warn))
            const [ex, ey, eb] = hist[k]
            for (let i = 0; i < 4; i++) {
              ctx.strokeStyle = alpha(cols[i], 0.45)
              ctx.setLineDash([2, 4])
              ctx.beginPath()
              ctx.arc(X(SATS[i][0]), Y(SATS[i][1]), Math.max(0, pr[i] - eb) * s, 0, Math.PI * 2)
              ctx.stroke()
              ctx.setLineDash([])
            }
            msg = `Iteration ${k}: position (${ex.toFixed(1)}, ${ey.toFixed(1)}), clock error ${eb.toFixed(2)} km. The solver shrinks all ranges by the same clock error until they meet.`
            col = k >= 3 ? p.good : p.text
          }
          ctx.font = '700 12px system-ui, sans-serif'
          const mw = Math.min(w - 20, ctx.measureText(msg).width + 24)
          ctx.fillStyle = alpha(p.bg, 0.88)
          ctx.fillRect(w / 2 - mw / 2, h - 30, mw, 24)
          text(ctx, msg, w / 2, h - 18, col, 12, 'center', 700)
        }}
      />
      {(mode === 'bias' || mode === 'solve') && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Receiver clock error (as distance)" value={bias} min={0} max={20} step={1} onChange={(v) => { setBias(v); clock.restart() }} unit="km" />
        </div>
      )}
    </div>
  )
}
