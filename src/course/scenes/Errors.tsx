import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Segmented, Toggle } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, gauss } from '../gps'

const MODES = ['budget', 'iono', 'multipath', 'dop', 'scatter', 'canyon'] as const
const BUDGET: [string, number, string][] = [
  ['ionosphere delay', 4.0, 'c1'],
  ['satellite clock', 1.5, 'c2'],
  ['orbit (ephemeris)', 1.5, 'c3'],
  ['multipath', 1.0, 'c4'],
  ['troposphere', 0.5, 'c5'],
  ['receiver noise', 0.3, 'c6'],
]

export default function Errors({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'budget'
  const [elev, setElev] = useState(20)
  const [night, setNight] = useState(false)
  const [geom, setGeom] = useState<'good' | 'poor'>('poor')
  const [dual, setDual] = useState(false)
  const [height, setHeight] = useState(60)
  const pts = useMemo(() => {
    const r = rng(9)
    return [...Array(400)].map(() => [gauss(r), gauss(r)] as [number, number])
  }, [])

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, elev, night, geom, dual, height]}
        label="GPS error sources: the error budget, ionospheric delay, multipath reflections, satellite geometry (dilution of precision), scatter of position fixes and urban canyons"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'budget') {
            const L = 190
            const bw = w - L - 120
            const tot = Math.sqrt(BUDGET.reduce((a, [, v]) => a + v * v, 0))
            text(ctx, 'Typical single-frequency range error sources (metres, 1σ, illustrative)', 30, 34, p.text, 13, 'left', 750)
            BUDGET.forEach(([n, v, c], i) => {
              const y = 70 + i * 40
              const f = Math.min(1, Math.max(0, (lt - i * 0.25) / 0.6))
              text(ctx, n, L - 12, y + 10, p.text, 12, 'right', 650)
              ctx.fillStyle = p.surface2
              rrect(ctx, L, y, bw, 20, 5)
              ctx.fill()
              ctx.fillStyle = p[c as 'c1']
              rrect(ctx, L, y, Math.max(3, (bw * v * f) / 4.5), 20, 5)
              ctx.fill()
              mono(ctx, `${v.toFixed(1)} m`, L + (bw * v * f) / 4.5 + 10, y + 10, p.text, 11, 'left')
            })
            text(ctx, `Combined: about ${tot.toFixed(1)} m per range. Multiplied by the geometry factor (DOP, step 4), a phone typically lands within ~5 m.`, 30, h - 46, p.text, 12, 'left', 650)
            text(ctx, 'Errors add “in quadrature” (square root of the sum of squares) because they are independent.', 30, h - 24, p.muted, 11, 'left')
            return
          }
          if (mode === 'iono') {
            const gy = h - 60
            const iy0 = 120
            const iy1 = 170
            ctx.fillStyle = alpha(p.good, 0.15)
            ctx.fillRect(0, gy, w, h - gy)
            const dens = night ? 0.12 : 0.35
            ctx.fillStyle = alpha(p.c5, dens)
            ctx.fillRect(0, iy0, w, iy1 - iy0)
            text(ctx, `ionosphere (charged gas, 50–1,000 km) ${night ? '— thinner at night' : '— thickest in the afternoon'}`, w - 20, iy0 - 8, p.c5, 11.5, 'right', 700)
            const rxp: [number, number] = [w * 0.7, gy]
            const e = (elev * Math.PI) / 180
            const len = Math.min((gy - 30) / Math.sin(e), (rxp[0] - 20) / Math.cos(e))
            const sx = rxp[0] - Math.cos(e) * len
            const sy = rxp[1] - Math.sin(e) * len
            ctx.strokeStyle = p.accent
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(sx, sy)
            ctx.lineTo(rxp[0], rxp[1])
            ctx.stroke()
            const f = (lt % 2) / 2
            const inIono = (y: number) => y > iy0 && y < iy1
            const py = sy + (rxp[1] - sy) * f
            glowDot(ctx, sx + (rxp[0] - sx) * f, py, 6, inIono(py) ? p.bad : p.warn)
            glowDot(ctx, rxp[0], rxp[1], 7, p.text)
            glowDot(ctx, sx, sy, 7, p.accent)
            text(ctx, 'satellite', sx + 10, sy - 10, p.accent, 11, 'left', 700)
            const slant = 1 / Math.sqrt(1 - Math.pow(Math.cos(e) * 0.94, 2))
            const delay = (night ? 1.5 : 5) * slant
            text(ctx, `path through the layer ≈ ${slant.toFixed(1)}× the vertical`, 20, 220, p.text, 12.5, 'left', 700)
            text(ctx, `extra delay ≈ ${delay.toFixed(1)} m of range`, 20, 244, delay > 8 ? p.bad : p.warn, 14, 'left', 750)
            ;['Signals slow down in the ionosphere, so they arrive late and look', 'further away. Low satellites cross more of it. Receivers use a', 'broadcast model to remove ~half; dual-frequency receivers measure', 'it directly, because the delay depends on frequency.'].forEach((l, i) => text(ctx, l, 20, 276 + i * 18, p.muted, 11, 'left'))
            return
          }
          if (mode === 'multipath') {
            const gy = h - 60
            ctx.fillStyle = alpha(p.good, 0.15)
            ctx.fillRect(0, gy, w, h - gy)
            const bx = w * 0.8
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = p.border
            ctx.fillRect(bx, 70, 90, gy - 70)
            ctx.strokeRect(bx, 70, 90, gy - 70)
            for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) {
              ctx.fillStyle = alpha(p.accent, 0.25)
              ctx.fillRect(bx + 12 + c * 26, 84 + r * 34, 14, 18)
            }
            const rxp: [number, number] = [w * 0.66, gy - 10]
            const sat: [number, number] = [w * 0.5, 40]
            const refl: [number, number] = [bx, 150]
            const satR: [number, number] = [w - 14, 30]
            ctx.strokeStyle = p.accent
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.moveTo(sat[0], sat[1])
            ctx.lineTo(rxp[0], rxp[1])
            ctx.stroke()
            text(ctx, 'direct', (sat[0] + rxp[0]) / 2 - 8, (sat[1] + rxp[1]) / 2, p.accent, 11, 'right', 700)
            ctx.strokeStyle = p.bad
            ctx.setLineDash([6, 4])
            ctx.beginPath()
            ctx.moveTo(satR[0], satR[1])
            ctx.lineTo(bx + 90, 70)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(sat[0] + 60, sat[1] - 14)
            ctx.lineTo(refl[0], refl[1])
            ctx.lineTo(rxp[0], rxp[1])
            ctx.stroke()
            ctx.setLineDash([])
            text(ctx, 'reflected (longer path)', refl[0] - 10, refl[1] - 14, p.bad, 11, 'right', 700)
            text(ctx, 'blocked', bx + 45, 60, p.bad, 11, 'center', 700)
            glowDot(ctx, sat[0], sat[1], 6, p.accent)
            glowDot(ctx, satR[0], satR[1], 6, p.muted)
            glowDot(ctx, rxp[0], rxp[1], 7, p.text)
            const f = (lt % 2.4) / 2.4
            const a: [number, number] = f < 0.5 ? [sat[0] + 60 + (refl[0] - sat[0] - 60) * f * 2, sat[1] - 14 + (refl[1] - sat[1] + 14) * f * 2] : [refl[0] + (rxp[0] - refl[0]) * (f - 0.5) * 2, refl[1] + (rxp[1] - refl[1]) * (f - 0.5) * 2]
            glowDot(ctx, a[0], a[1], 4, p.bad)
            ;['Signals bounce off buildings, water and cars.', 'A reflected copy travels further, so it', 'arrives late and distorts the timing.', 'If the direct path is blocked, the receiver', 'may lock on to the reflection alone: errors', 'of tens of metres, the “wrong side of the', 'street” effect in cities.'].forEach((l, i) => text(ctx, l, 20, 110 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'dop') {
            const cx = w * 0.38
            const cy = h / 2 + 10
            const s = Math.min(w, h) / 320
            const sats: [number, number][] = geom === 'good' ? [[-110, -60], [110, -60], [0, 120]] : [[-30, -125], [10, -130], [40, -120]]
            const rx: [number, number] = [0, 0]
            const band = 6
            // sample region where all bands overlap
            ctx.fillStyle = alpha(p.bad, 0.5)
            let cnt = 0
            for (let gx = -120; gx <= 120; gx += 2) for (let gy = -120; gy <= 120; gy += 2) {
              const ok = sats.every(([sx, sy]) => Math.abs(Math.hypot(gx - sx, gy - sy) - Math.hypot(rx[0] - sx, rx[1] - sy)) < band)
              if (ok) {
                cnt++
                ctx.fillRect(cx + gx * s - s, cy + gy * s - s, 2 * s, 2 * s)
              }
            }
            sats.forEach(([sx, sy], i) => {
              const r = Math.hypot(rx[0] - sx, rx[1] - sy)
              const col = [p.c1, p.c2, p.c3][i]
              ctx.strokeStyle = alpha(col, 0.25)
              ctx.lineWidth = band * 2 * s
              ctx.beginPath()
              ctx.arc(cx + sx * s, cy + sy * s, r * s, 0, Math.PI * 2)
              ctx.stroke()
              glowDot(ctx, cx + sx * s, cy + sy * s, 6, col)
              ctx.strokeStyle = alpha(col, 0.5)
              ctx.lineWidth = 1
              ctx.beginPath()
              ctx.moveTo(cx, cy)
              ctx.lineTo(cx + sx * s, cy + sy * s)
              ctx.stroke()
            })
            glowDot(ctx, cx, cy, 4, p.text)
            const rxx = w * 0.7
            text(ctx, geom === 'good' ? 'Satellites spread across the sky' : 'Satellites bunched together', rxx, 70, p.text, 14, 'left', 750)
            text(ctx, `uncertainty area: ${cnt} units²`, rxx, 100, geom === 'good' ? p.good : p.bad, 13, 'left', 750)
            ;['Each range has an error band (shaded ring).', 'Where bands cross at wide angles, the', 'overlap (red) is small. When satellites are', 'close together, bands cross at shallow', 'angles and the overlap stretches out.', '', 'This geometry multiplier is the Dilution of', 'Precision (DOP): ~1–2 is good, >6 poor.'].forEach((l, i) => text(ctx, l, rxx, 140 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'scatter') {
            const cx = w * 0.35
            const cy = h / 2
            const sc = Math.min(h, w) / 30
            const sig = dual ? 1.2 : 3.2
            const k = Math.min(pts.length, Math.floor(lt * 40))
            ctx.strokeStyle = p.grid
            for (let r = 2; r <= 10; r += 2) {
              ctx.beginPath()
              ctx.arc(cx, cy, r * sc, 0, Math.PI * 2)
              ctx.stroke()
              mono(ctx, `${r} m`, cx + r * sc + 2, cy - 4, p.muted, 9, 'left')
            }
            pts.slice(0, k).forEach(([a, b], i) => {
              ctx.fillStyle = alpha(i === k - 1 ? p.warn : p.accent, i === k - 1 ? 1 : 0.55)
              ctx.beginPath()
              ctx.arc(cx + a * sig * sc * 0.7, cy + b * sig * sc * 0.7, i === k - 1 ? 4 : 2.2, 0, Math.PI * 2)
              ctx.fill()
            })
            ctx.strokeStyle = p.good
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(cx, cy, 2.45 * sig * 0.7 * sc, 0, Math.PI * 2)
            ctx.stroke()
            glowDot(ctx, cx, cy, 4, p.text)
            const rx = w * 0.66
            text(ctx, 'A receiver standing still', rx, 70, p.text, 14, 'left', 750)
            text(ctx, `${k} fixes, one per second`, rx, 98, p.muted, 12, 'left')
            text(ctx, `95% within ≈ ${(2.45 * sig * 0.7).toFixed(1)} m (green circle)`, rx, 124, p.good, 13, 'left', 750)
            ;['Even motionless, the reported position', 'wanders as satellites move, the', 'atmosphere changes and noise varies.', '', 'Dual-frequency phones (L1 + L5) remove', 'most ionospheric error and get much', 'tighter.'].forEach((l, i) => text(ctx, l, rx, 160 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          // canyon: sky plot with building mask
          const cx = w * 0.3
          const cy = h / 2
          const R = Math.min(h * 0.42, w * 0.25)
          const blockEl = Math.atan2(height, 15) * 180 / Math.PI
          ctx.fillStyle = alpha(p.accent, 0.05)
          ctx.beginPath()
          ctx.arc(cx, cy, R, 0, Math.PI * 2)
          ctx.fill()
          // buildings block east and west (street runs north–south)
          ctx.fillStyle = alpha(p.muted, 0.35)
          ;[[Math.PI * 0.25, Math.PI * 0.75], [Math.PI * 1.25, Math.PI * 1.75]].forEach(([a0, a1]) => {
            ctx.beginPath()
            ctx.arc(cx, cy, R, a0 - Math.PI / 2, a1 - Math.PI / 2)
            ctx.arc(cx, cy, R * (1 - blockEl / 90), a1 - Math.PI / 2, a0 - Math.PI / 2, true)
            ctx.closePath()
            ctx.fill()
          })
          const r = rng(4)
          let vis = 0
          for (let i = 0; i < 12; i++) {
            const az = r() * Math.PI * 2
            const el = 5 + r() * 80
            const east = Math.sin(az)
            const blocked = Math.abs(east) > Math.SQRT1_2 && el < blockEl
            if (!blocked) vis++
            const rr = R * (1 - el / 90)
            glowDot(ctx, cx + Math.sin(az) * rr, cy - Math.cos(az) * rr, blocked ? 4 : 6, blocked ? p.bad : p.accent)
          }
          ;['N', 'E', 'S', 'W'].forEach((d, i) => text(ctx, d, cx + Math.sin(i * Math.PI / 2) * (R + 14), cy - Math.cos(i * Math.PI / 2) * (R + 14), p.muted, 11, 'center', 700))
          const rx = w * 0.6
          text(ctx, 'Urban canyon (street running north–south)', rx, 60, p.text, 14, 'left', 750)
          text(ctx, `buildings ${height} m tall, street 30 m wide`, rx, 88, p.muted, 12, 'left')
          text(ctx, `${vis} of 12 satellites with a clear view`, rx, 116, vis >= 6 ? p.good : vis >= 4 ? p.warn : p.bad, 13, 'left', 750)
          ;['Grey = sky hidden by buildings. The visible', 'satellites are all in a narrow north–south', 'strip, so geometry (DOP) is poor along', 'the street’s width, and reflections add', 'multipath. Using more constellations', '(Galileo, BeiDou…) helps a lot.'].forEach((l, i) => text(ctx, l, rx, 152 + i * 19, p.muted, 11.5, 'left'))
        }}
      />
      {mode === 'iono' && (
        <div className="flex flex-wrap items-center gap-6 border-t border-line px-4 py-4">
          <div className="min-w-56 flex-1"><Slider label="Satellite elevation" value={elev} min={5} max={90} step={1} onChange={setElev} unit="°" /></div>
          <Toggle label="Night time" checked={night} onChange={setNight} />
        </div>
      )}
      {mode === 'dop' && (
        <div className="border-t border-line px-4 py-4">
          <Segmented value={geom} onChange={setGeom} options={[{ value: 'poor', label: 'Bunched (high DOP)' }, { value: 'good', label: 'Spread out (low DOP)' }]} />
        </div>
      )}
      {mode === 'scatter' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Dual-frequency (L1 + L5)" checked={dual} onChange={(v) => { setDual(v); clock.restart() }} />
        </div>
      )}
      {mode === 'canyon' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Building height" value={height} min={0} max={150} step={5} onChange={setHeight} unit="m" />
        </div>
      )}
    </div>
  )
}
