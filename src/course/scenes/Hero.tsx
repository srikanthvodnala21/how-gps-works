import { Canvas, text, glowDot } from '../../kit/Canvas'
import type { SceneProps } from '../../kit/types'
import { SATS, satPos, alpha, DEG } from '../gps'

/** Rotating Earth with the GPS constellation; range rings pulse from 4 satellites to a receiver. */
export default function Hero(_: SceneProps) {
  return (
    <Canvas
      height={330}
      label="The GPS constellation circling Earth while four satellites send timing signals to a receiver"
      draw={({ ctx, w, h, t, p }) => {
        const cx = w / 2
        const cy = h / 2
        const R = Math.min(h * 0.2, w * 0.12)
        const spin = t * 0.12
        const tilt = 22 * DEG
        const proj = ([x, y, z]: [number, number, number]): [number, number, number] => {
          const x1 = x * Math.cos(spin) - y * Math.sin(spin)
          const y1 = x * Math.sin(spin) + y * Math.cos(spin)
          const y2 = y1 * Math.cos(tilt) - z * Math.sin(tilt)
          const z2 = y1 * Math.sin(tilt) + z * Math.cos(tilt)
          return [cx + x1 * R, cy - z2 * R, y2]
        }
        const hrs = t * 0.4
        const pts = SATS.map((s) => proj(satPos(s, hrs)))
        pts.filter((q) => q[2] > 0).forEach((q) => glowDot(ctx, q[0], q[1], 3, alpha(p.accent, 0.45)))
        const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R)
        g.addColorStop(0, '#3b82f6')
        g.addColorStop(1, '#1e3a8a')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cx, cy, R, 0, Math.PI * 2)
        ctx.fill()
        const rx: [number, number] = [cx - R * 0.25, cy - R * 0.92]
        const front = pts.map((q, i) => ({ q, i })).filter((o) => o.q[2] <= 0 && o.q[1] < cy).sort((a, b) => a.q[1] - b.q[1]).slice(0, 4)
        front.forEach(({ q }, k) => {
          const d = Math.hypot(q[0] - rx[0], q[1] - rx[1])
          const f = ((t * 0.5 + k * 0.25) % 1)
          ctx.strokeStyle = alpha([p.c1, p.c2, p.c3, p.c4][k], 0.5 * (1 - f))
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(q[0], q[1], d * f, 0, Math.PI * 2)
          ctx.stroke()
          ctx.strokeStyle = alpha([p.c1, p.c2, p.c3, p.c4][k], 0.35)
          ctx.setLineDash([3, 4])
          ctx.beginPath()
          ctx.moveTo(q[0], q[1])
          ctx.lineTo(rx[0], rx[1])
          ctx.stroke()
          ctx.setLineDash([])
        })
        pts.filter((q) => q[2] <= 0).forEach((q) => glowDot(ctx, q[0], q[1], 4.5, p.accent))
        glowDot(ctx, rx[0], rx[1], 5, p.warn)
        text(ctx, 'you', rx[0] - 10, rx[1] + 2, p.warn, 11, 'right', 750)
      }}
    />
  )
}
