import { useState } from 'react'
import { Canvas, rrect, text, glowDot } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { SATS, satPos, subPoint, elevation, azimuth, alpha, R_EARTH, GPS_ALT, DEG } from '../gps'

const MODES = ['listen', 'orbit', 'constellation', 'ground', 'sky', 'segments'] as const
const PLANE_COLS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'] as const
const LAT = 17.4
const LON = 78.5

/** Very rough continent outlines (lon, lat) for an equirectangular map. */
export const LAND: [number, number][][] = [
  [[-168, 66], [-140, 70], [-95, 72], [-62, 60], [-55, 50], [-80, 25], [-97, 18], [-82, 8], [-105, 20], [-125, 40], [-125, 50], [-150, 60]],
  [[-80, 10], [-50, 0], [-35, -8], [-40, -22], [-58, -38], [-70, -55], [-75, -40], [-72, -18], [-80, -2]],
  [[-10, 36], [-17, 15], [-8, 5], [10, 4], [12, -10], [18, -34], [32, -28], [40, -15], [51, 12], [43, 12], [33, 30], [10, 37]],
  [[-10, 36], [-9, 44], [-2, 48], [5, 58], [25, 70], [60, 70], [100, 77], [140, 72], [180, 68], [160, 58], [140, 50], [120, 30], [108, 18], [100, 8], [92, 22], [80, 8], [72, 20], [60, 25], [48, 30], [35, 36], [26, 40], [12, 44]],
  [[114, -22], [122, -18], [136, -12], [146, -18], [153, -28], [146, -39], [135, -34], [116, -34]],
  [[-50, 60], [-20, 72], [-25, 82], [-60, 82], [-72, 76]],
]

export default function Orbits({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'listen'
  const [mask, setMask] = useState(10)

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, mask]}
        label="GPS satellites: one-way broadcasts, orbit altitude, the 6-plane constellation, ground tracks, the sky above a receiver and the three segments"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const earth = (cx: number, cy: number, r: number) => {
            const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r)
            g.addColorStop(0, '#3b82f6')
            g.addColorStop(1, '#1e3a8a')
            ctx.fillStyle = g
            ctx.beginPath()
            ctx.arc(cx, cy, r, 0, Math.PI * 2)
            ctx.fill()
          }
          const sat = (x: number, y: number, col: string, s = 1) => {
            ctx.fillStyle = alpha(p.accent2, 0.85)
            ctx.fillRect(x - 13 * s, y - 3 * s, 8 * s, 6 * s)
            ctx.fillRect(x + 5 * s, y - 3 * s, 8 * s, 6 * s)
            ctx.fillStyle = col
            ctx.fillRect(x - 4 * s, y - 4 * s, 8 * s, 8 * s)
          }
          if (mode === 'listen') {
            const gy = h - 70
            ctx.fillStyle = alpha(p.good, 0.15)
            ctx.fillRect(0, gy, w, h - gy)
            const sx = [w * 0.18, w * 0.42, w * 0.66, w * 0.86]
            sx.forEach((x, i) => {
              const y = 60 + (i % 2) * 30
              sat(x, y, p.accent)
              for (let k = 0; k < 4; k++) {
                const r = ((lt * 60 + k * 70 + i * 25) % 280)
                ctx.strokeStyle = alpha(p.accent, Math.max(0, 0.55 - r / 500))
                ctx.lineWidth = 1.5
                ctx.beginPath()
                ctx.arc(x, y, r, 0.15 * Math.PI, 0.85 * Math.PI)
                ctx.stroke()
              }
            })
            const ph = (x: number, label: string) => {
              ctx.fillStyle = p.surface2
              ctx.strokeStyle = p.text
              ctx.lineWidth = 2
              rrect(ctx, x - 12, gy - 40, 24, 40, 5)
              ctx.fill()
              ctx.stroke()
              text(ctx, label, x, gy + 16, p.text, 10.5, 'center', 650)
            }
            ph(w * 0.3, 'phone')
            ph(w * 0.55, 'car')
            ph(w * 0.75, 'watch')
            text(ctx, 'Receivers only listen: they never transmit to the satellites.', w / 2, gy + 40, p.text, 12.5, 'center', 700)
            text(ctx, 'That is why GPS works for unlimited users, needs no account or signal plan, and the satellites cannot track you.', w / 2, gy + 58, p.muted, 11)
            return
          }
          if (mode === 'orbit') {
            const cx = w * 0.32
            const cy = h / 2 + 10
            const sc = (Math.min(w * 0.3, h * 0.46)) / (R_EARTH + 35_786)
            earth(cx, cy, R_EARTH * sc)
            const orbits: [string, number, number, string][] = [
              ['ISS 400 km (92 min)', 400, 92 / 60, p.muted],
              ['GPS 20,200 km (11 h 58 min)', GPS_ALT, 11.967, p.accent],
              ['geostationary 35,786 km (24 h)', 35_786, 23.934, p.c4],
            ]
            orbits.forEach(([n, alt, per, col], i) => {
              const r = (R_EARTH + alt) * sc
              ctx.strokeStyle = alpha(col, 0.6)
              ctx.setLineDash(i === 1 ? [] : [4, 4])
              ctx.lineWidth = i === 1 ? 2 : 1
              ctx.beginPath()
              ctx.arc(cx, cy, r, 0, Math.PI * 2)
              ctx.stroke()
              ctx.setLineDash([])
              const a = (lt / 8) * (24 / per) * Math.PI * 2 * 0.25 - Math.PI / 2
              glowDot(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, i === 1 ? 6 : 4, col)
              text(ctx, n, w * 0.64, 70 + i * 28, col, 12, 'left', 700)
            })
            ;['GPS satellites fly in medium Earth orbit, about', '3 Earth-diameters up, at ~3.9 km/s.', '', 'Each orbits twice a day, so the same pattern', 'repeats over a location every sidereal day.', '', 'High enough that one satellite sees almost', 'a third of the Earth; low enough for a', 'signal a phone can still pick up.'].forEach((l, i) => text(ctx, l, w * 0.64, 170 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          if (mode === 'constellation') {
            const cx = w * 0.36
            const cy = h / 2
            const R = Math.min(h * 0.17, w * 0.1)
            const tilt = 25 * DEG
            const spin = lt * 0.15
            const proj = ([x, y, z]: [number, number, number]): [number, number, number] => {
              const x1 = x * Math.cos(spin) - y * Math.sin(spin)
              const y1 = x * Math.sin(spin) + y * Math.cos(spin)
              const y2 = y1 * Math.cos(tilt) - z * Math.sin(tilt)
              const z2 = y1 * Math.sin(tilt) + z * Math.cos(tilt)
              return [cx + x1 * R, cy - z2 * R, y2]
            }
            const hrs = lt * 0.5
            // orbit rings
            for (let pl = 0; pl < 6; pl++) {
              const col = p[PLANE_COLS[pl]]
              ctx.strokeStyle = alpha(col, 0.35)
              ctx.lineWidth = 1
              ctx.beginPath()
              for (let k = 0; k <= 72; k++) {
                const [x, y] = proj(satPos({ plane: pl, slot: 0, raan: pl * 60 * DEG, u0: (k / 72) * Math.PI * 2 }, 0))
                if (k) ctx.lineTo(x, y)
                else ctx.moveTo(x, y)
              }
              ctx.stroke()
            }
            const pts = SATS.map((s) => ({ s, q: proj(satPos(s, hrs)) }))
            pts.filter((o) => o.q[2] > 0).forEach(({ s, q }) => glowDot(ctx, q[0], q[1], 3.5, alpha(p[PLANE_COLS[s.plane]], 0.5)))
            earth(cx, cy, R)
            pts.filter((o) => o.q[2] <= 0).forEach(({ s, q }) => glowDot(ctx, q[0], q[1], 4.5, p[PLANE_COLS[s.plane]]))
            const rx = w * 0.66
            text(ctx, 'The constellation', rx, 56, p.text, 15, 'left', 750)
            ;['24 baseline slots in 6 orbital planes', '(colours), tilted 55° to the equator.', '', 'About 31 satellites are active today;', 'spares fill gaps and add coverage.', '', 'The layout guarantees at least 4', 'satellites above the horizon anywhere', 'on Earth, at any time.'].forEach((l, i) => text(ctx, l, rx, 88 + i * 19, p.muted, 11.5, 'left'))
            for (let i = 0; i < 6; i++) {
              glowDot(ctx, rx + 6 + i * 34, 290, 5, p[PLANE_COLS[i]])
              text(ctx, 'ABCDEF'[i], rx + 6 + i * 34, 308, p.muted, 10.5, 'center', 700)
            }
            return
          }
          if (mode === 'ground') {
            const L = 20
            const T = 30
            const W = w - 40
            const H = Math.min(h - 80, W / 2)
            const X = (lon: number) => L + ((lon + 180) / 360) * W
            const Y = (lat: number) => T + ((90 - lat) / 180) * H
            ctx.fillStyle = alpha(p.accent, 0.06)
            ctx.fillRect(L, T, W, H)
            ctx.fillStyle = alpha(p.good, 0.22)
            LAND.forEach((poly) => {
              ctx.beginPath()
              poly.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))))
              ctx.closePath()
              ctx.fill()
            })
            ctx.strokeStyle = p.grid
            ;[-55, 0, 55].forEach((la) => {
              ctx.beginPath()
              ctx.moveTo(L, Y(la))
              ctx.lineTo(L + W, Y(la))
              ctx.stroke()
              text(ctx, `${la}°`, L + 4, Y(la) - 6, p.muted, 9.5, 'left')
            })
            const hrsNow = (lt * 1.6) % 24
            ;[0, 5, 10].forEach((si, k) => {
              const s = SATS[si]
              const col = p[PLANE_COLS[k * 2]]
              ctx.fillStyle = col
              for (let hh = 0; hh <= hrsNow; hh += 0.08) {
                const [la, lo] = subPoint(s, hh)
                ctx.fillRect(X(lo) - 1, Y(la) - 1, 2, 2)
              }
              const [la, lo] = subPoint(s, hrsNow)
              glowDot(ctx, X(lo), Y(la), 5, col)
            })
            text(ctx, `${hrsNow.toFixed(1)} h`, L + W - 6, T + 14, p.text, 12, 'right', 700)
            text(ctx, 'Ground tracks: the point on Earth directly below three satellites. Each traces a wave between 55°N and 55°S and returns to the same track every day.', w / 2, T + H + 26, p.muted, 11)
            return
          }
          if (mode === 'sky') {
            const cx = w * 0.3
            const cy = h / 2
            const R = Math.min(h * 0.42, w * 0.25)
            const hrs = lt * 0.25
            ctx.fillStyle = alpha(p.accent, 0.05)
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.fill()
            ctx.strokeStyle = p.grid
            ;[0, 30, 60].forEach((e) => {
              ctx.beginPath()
              ctx.arc(cx, cy, R * (1 - e / 90), 0, Math.PI * 2)
              ctx.stroke()
            })
            ctx.fillStyle = alpha(p.bad, 0.12)
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.arc(cx, cy, R * (1 - mask / 90), 0, Math.PI * 2, true)
            ctx.fill()
            ;['N', 'E', 'S', 'W'].forEach((d, i) => text(ctx, d, cx + Math.sin(i * Math.PI / 2) * (R + 14), cy - Math.cos(i * Math.PI / 2) * (R + 14), p.muted, 11, 'center', 700))
            let used = 0
            let up = 0
            SATS.forEach((s, i) => {
              const el = elevation(s, hrs, LAT, LON)
              if (el < 0) return
              up++
              const az = azimuth(s, hrs, LAT, LON) * DEG
              const r = R * (1 - el / 90)
              const ok = el >= mask
              if (ok) used++
              glowDot(ctx, cx + Math.sin(az) * r, cy - Math.cos(az) * r, ok ? 6 : 4, ok ? p.accent : p.muted)
              text(ctx, `G${String(i + 1).padStart(2, '0')}`, cx + Math.sin(az) * r + 10, cy - Math.cos(az) * r - 8, ok ? p.text : p.muted, 9.5, 'left', 650)
            })
            const rx = w * 0.6
            text(ctx, 'Sky plot above Hyderabad', rx, 60, p.text, 15, 'left', 750)
            text(ctx, `${up} satellites above the horizon`, rx, 96, p.text, 13, 'left', 700)
            text(ctx, `${used} above the ${mask}° elevation mask (usable)`, rx, 120, used >= 4 ? p.good : p.bad, 13, 'left', 700)
            ;['Centre = straight overhead, edge = horizon.', 'Satellites near the horizon pass through', 'more atmosphere and are easily blocked,', 'so receivers often ignore them (the red', 'ring). Watch them rise and set.'].forEach((l, i) => text(ctx, l, rx, 160 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          // segments
          const cols: [string, string[], string][] = [
            ['Space segment', ['~31 satellites', 'atomic clocks on board', 'broadcast time + orbit data'], p.accent],
            ['Control segment', ['monitor stations worldwide', 'master control station', 'upload clock & orbit corrections'], p.accent2],
            ['User segment', ['billions of receivers', 'phones, cars, planes, ships', 'farms, banks, power grids'], p.c3],
          ]
          const cw = (w - 80) / 3
          cols.forEach(([n, items, col], i) => {
            const x = 30 + i * (cw + 10)
            ctx.fillStyle = alpha(col, 0.1)
            ctx.strokeStyle = col
            ctx.lineWidth = 1.5
            rrect(ctx, x, 60, cw, 190, 12)
            ctx.fill()
            ctx.stroke()
            text(ctx, n, x + cw / 2, 86, col, 14, 'center', 750)
            items.forEach((it, k) => text(ctx, it, x + cw / 2, 126 + k * 32, p.text, 12, 'center', 600))
          })
          const f = (lt % 3) / 3
          glowDot(ctx, 30 + cw * 1.5 + 10 - (cw + 10) * f, 270, 5, p.accent2)
          text(ctx, 'uploads', 30 + cw + 5, 290, p.accent2, 10.5, 'center', 700)
          glowDot(ctx, 30 + cw / 2 + (cw * 2 + 20) * f, 300, 5, p.accent)
          text(ctx, 'signals (one-way, to everyone)', 30 + cw * 1.5 + 10, 320, p.accent, 10.5, 'center', 700)
          text(ctx, 'GPS is run by the US Space Force. Russia (GLONASS), the EU (Galileo), China (BeiDou), Japan (QZSS) and India (NavIC) run their own.', w / 2, h - 30, p.muted, 11)
        }}
      />
      {mode === 'sky' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Elevation mask" value={mask} min={0} max={40} step={5} onChange={setMask} unit="°" />
        </div>
      )}
    </div>
  )
}
