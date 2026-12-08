import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Toggle } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha } from '../gps'

const MODES = ['coldstart', 'agps', 'differential', 'rtk', 'gnss', 'fusion'] as const
const SYS: [string, number, string][] = [
  ['GPS (USA)', 10, 'c1'],
  ['Galileo (EU)', 8, 'c2'],
  ['GLONASS (Russia)', 7, 'c3'],
  ['BeiDou (China)', 12, 'c4'],
]

export default function Augment({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'coldstart'
  const [on, setOn] = useState([true, true, false, false])
  const [corr, setCorr] = useState(true)
  const [tunnel, setTunnel] = useState(true)

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, on.join(), corr, tunnel]}
        label="Improving GPS: cold-start time, assisted GPS, differential corrections, RTK carrier-phase positioning, multiple constellations and sensor fusion in phones"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'coldstart' || mode === 'agps') {
            const ag = mode === 'agps'
            const L = 220
            const W = w - L - 40
            const total = 45
            const X = (s: number) => L + (s / total) * W
            const tasks: [string, number, number, string][] = ag
              ? [['download orbits (mobile data)', 0, 2, p.c2], ['search known satellites', 2, 4, p.c1], ['lock on, measure ranges', 4, 6, p.c3], ['first fix', 6, 6.5, p.good]]
              : [['search all codes & Dopplers', 0, 12, p.c1], ['lock on to satellites', 12, 15, p.c3], ['read ephemeris at 50 bit/s', 15, 45, p.c4], ['first fix', 44.5, 45, p.good]]
            const now = Math.min(total, lt * (ag ? 3 : 9))
            text(ctx, ag ? 'Assisted GPS (A-GPS): the phone gets satellite data from the internet' : 'Cold start: a receiver with no idea where or when it is', 30, 36, p.text, 14, 'left', 750)
            tasks.forEach(([n, a, b, col], i) => {
              const y = 80 + i * 50
              text(ctx, n, L - 12, y + 12, p.text, 11.5, 'right', 650)
              ctx.fillStyle = p.surface2
              rrect(ctx, X(a), y, Math.max(4, X(b) - X(a)), 24, 6)
              ctx.fill()
              const fb = Math.min(b, Math.max(a, now))
              ctx.fillStyle = col
              rrect(ctx, X(a), y, Math.max(0, X(fb) - X(a)), 24, 6)
              ctx.fill()
            })
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(L, 290)
            ctx.lineTo(L + W, 290)
            ctx.stroke()
            for (let s = 0; s <= total; s += 5) mono(ctx, `${s}s`, X(s), 304, p.muted, 10)
            ctx.strokeStyle = p.warn
            ctx.beginPath()
            ctx.moveTo(X(now), 70)
            ctx.lineTo(X(now), 290)
            ctx.stroke()
            text(ctx, ag ? 'Time to first fix: a few seconds. The slow broadcast download is skipped entirely.' : 'Time to first fix: 30 s to minutes. The full almanac takes 12.5 minutes to broadcast.', 30, h - 46, ag ? p.good : p.bad, 12.5, 'left', 700)
            text(ctx, ag ? 'Phones also use cell towers and Wi-Fi to guess a rough position and the exact time.' : 'Stand-alone receivers (old car units, hiking GPS) behave like this after being off for a long time.', 30, h - 24, p.muted, 11, 'left')
            return
          }
          if (mode === 'differential') {
            const gy = h - 90
            ctx.fillStyle = alpha(p.good, 0.12)
            ctx.fillRect(0, gy, w, h - gy)
            const sx = [w * 0.2, w * 0.5, w * 0.8]
            sx.forEach((x) => glowDot(ctx, x, 40, 6, p.accent))
            const ref: [number, number] = [w * 0.28, gy]
            const user: [number, number] = [w * 0.68, gy]
            sx.forEach((x) => {
              ctx.strokeStyle = alpha(p.accent, 0.3)
              ctx.beginPath()
              ctx.moveTo(x, 40)
              ctx.lineTo(ref[0], ref[1])
              ctx.moveTo(x, 40)
              ctx.lineTo(user[0], user[1])
              ctx.stroke()
            })
            ctx.fillStyle = p.accent2
            ctx.fillRect(ref[0] - 4, ref[1] - 40, 8, 40)
            text(ctx, 'reference station', ref[0], gy + 18, p.accent2, 11.5, 'center', 700)
            text(ctx, '(position surveyed exactly)', ref[0], gy + 34, p.muted, 10.5)
            glowDot(ctx, user[0], user[1] - 6, 6, p.text)
            text(ctx, 'your receiver (up to ~100 km away)', user[0], gy + 18, p.text, 11.5, 'center', 700)
            const f = (lt % 2) / 2
            ctx.strokeStyle = alpha(p.accent2, 0.6)
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(ref[0], ref[1] - 40, f * (user[0] - ref[0]), -0.5, 0.1)
            ctx.stroke()
            text(ctx, '“satellite 7 reads 3.2 m too long right now”', (ref[0] + user[0]) / 2, gy - 70, p.accent2, 11.5, 'center', 700)
            const r = rng(Math.floor(lt * 3))
            const e = corr ? 0.5 : 4
            const ex = (r() - 0.5) * e * 6
            const ey = (r() - 0.5) * e * 3
            ctx.strokeStyle = corr ? p.good : p.bad
            ctx.setLineDash([3, 3])
            ctx.beginPath()
            ctx.arc(user[0], user[1] - 6, e * 6, 0, Math.PI * 2)
            ctx.stroke()
            ctx.setLineDash([])
            glowDot(ctx, user[0] + ex, user[1] - 6 + ey, 4, corr ? p.good : p.bad)
            text(ctx, 'Nearby receivers see almost the same atmospheric and orbit errors. The station measures them and broadcasts corrections:', 20, h - 34, p.muted, 11, 'left')
            text(ctx, 'DGPS, and satellite-based systems like WAAS, EGNOS and India’s GAGAN that aircraft use for approach landings.', 20, h - 16, p.muted, 11, 'left')
            return
          }
          if (mode === 'rtk') {
            const y0 = 140
            const L = 40
            const R = w - 40
            const lam = 64
            ctx.strokeStyle = p.accent
            ctx.lineWidth = 2
            ctx.beginPath()
            for (let x = L; x <= R; x += 2) {
              const y = y0 + Math.sin(((x - L) / lam) * Math.PI * 2 - lt * 3) * 30
              if (x === L) ctx.moveTo(x, y)
              else ctx.lineTo(x, y)
            }
            ctx.stroke()
            for (let x = L; x <= R; x += lam) {
              ctx.strokeStyle = alpha(p.muted, 0.4)
              ctx.beginPath()
              ctx.moveTo(x, y0 - 44)
              ctx.lineTo(x, y0 + 44)
              ctx.stroke()
            }
            text(ctx, 'carrier wave: one cycle = 19 cm', L, y0 - 60, p.accent, 12, 'left', 700)
            ctx.strokeStyle = p.c2
            ctx.lineWidth = 6
            ctx.beginPath()
            ctx.moveTo(L, y0 + 70)
            ctx.lineTo(L + lam * 6, y0 + 70)
            ctx.stroke()
            text(ctx, 'one code chip ≈ 293 m (not to scale)', L, y0 + 90, p.c2, 12, 'left', 700)
            ;['Normal GPS times the code: precise to a fraction of a chip, roughly metres.', 'RTK (real-time kinematic) also tracks the phase of the carrier wave itself, a few millimetres precise,', 'and uses a nearby base station to resolve how many whole cycles lie between receiver and satellite.', 'Result: 1–2 cm accuracy, used for surveying, self-steering tractors, drones and construction machines.'].forEach((l, i) => text(ctx, l, L, y0 + 130 + i * 20, i === 3 ? p.good : p.muted, 11.5, 'left', i === 3 ? 700 : 500))
            return
          }
          if (mode === 'gnss') {
            const cx = w * 0.3
            const cy = h / 2
            const R = Math.min(h * 0.42, w * 0.25)
            ctx.fillStyle = alpha(p.accent, 0.05)
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.fill()
            ctx.strokeStyle = p.grid
            ;[0.33, 0.66, 1].forEach((k) => {
              ctx.beginPath()
              ctx.arc(cx, cy, R * k, 0, Math.PI * 2)
              ctx.stroke()
            })
            let total = 0
            SYS.forEach(([, n, c], si) => {
              if (!on[si]) return
              total += n
              const r = rng(si * 31 + 7)
              for (let i = 0; i < n; i++) {
                const az = r() * Math.PI * 2 + lt * 0.02
                const rr = R * (0.1 + r() * 0.85)
                glowDot(ctx, cx + Math.sin(az) * rr, cy - Math.cos(az) * rr, 5, p[c as 'c1'])
              }
            })
            const rx = w * 0.6
            text(ctx, 'Multi-constellation GNSS', rx, 50, p.text, 15, 'left', 750)
            SYS.forEach(([n, k, c], i) => {
              glowDot(ctx, rx + 6, 88 + i * 26, 5, on[i] ? p[c as 'c1'] : p.muted)
              text(ctx, `${n}: ~${k} in view`, rx + 20, 88 + i * 26, on[i] ? p.text : p.muted, 12, 'left', 650)
            })
            text(ctx, `${total} satellites usable`, rx, 214, total >= 20 ? p.good : p.warn, 14, 'left', 750)
            ;['Modern phone chips listen to all of them at', 'once. More satellites: better geometry,', 'faster fixes, and enough left over when', 'buildings block half the sky. (Counts are', 'typical, not exact.)'].forEach((l, i) => text(ctx, l, rx, 246 + i * 19, p.muted, 11.5, 'left'))
            return
          }
          // fusion: path through a tunnel
          const gy = h / 2 + 30
          const L = 40
          const R = w - 40
          const tx0 = w * 0.38
          const tx1 = w * 0.68
          ctx.strokeStyle = p.muted
          ctx.lineWidth = 14
          ctx.beginPath()
          ctx.moveTo(L, gy)
          ctx.lineTo(R, gy)
          ctx.stroke()
          ctx.fillStyle = alpha(p.text, 0.35)
          rrect(ctx, tx0, gy - 40, tx1 - tx0, 80, 10)
          ctx.fill()
          text(ctx, 'tunnel: no satellites', (tx0 + tx1) / 2, gy - 52, p.text, 12, 'center', 700)
          const f = (lt % 6) / 6
          const x = L + (R - L) * f
          const inT = x > tx0 && x < tx1
          const shown = inT && !tunnel ? tx0 : x
          glowDot(ctx, shown, gy, 7, inT ? (tunnel ? p.warn : p.bad) : p.good)
          if (inT && !tunnel) text(ctx, 'position frozen at the entrance', tx0, gy + 34, p.bad, 11, 'center', 700)
          if (inT && tunnel) text(ctx, 'estimated from speed + gyroscope', x, gy + 34, p.warn, 11, 'center', 700)
          const srcs: [string, string][] = [['GNSS', 'absolute position, metres'], ['accelerometer + gyroscope', 'smooth motion between fixes, drifts slowly'], ['Wi-Fi / cell towers', 'rough position indoors'], ['barometer', 'which floor you are on'], ['map matching', 'snap to the road you must be on']]
          srcs.forEach(([a, b], i) => {
            text(ctx, a, 30, 40 + i * 20, p.accent, 11.5, 'left', 700)
            text(ctx, b, 220, 40 + i * 20, p.muted, 11.5, 'left')
          })
          text(ctx, 'A Kalman filter blends these sources, trusting each according to how noisy it is.', w / 2, h - 24, p.text, 12, 'center', 650)
        }}
      />
      {mode === 'differential' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Apply corrections from the reference station" checked={corr} onChange={setCorr} />
        </div>
      )}
      {mode === 'gnss' && (
        <div className="flex flex-wrap gap-5 border-t border-line px-4 py-4">
          {SYS.map(([n], i) => (
            <Toggle key={n} label={n} checked={on[i]} onChange={(v) => setOn(on.map((o, k) => (k === i ? v : o)))} />
          ))}
        </div>
      )}
      {mode === 'fusion' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Dead reckoning with motion sensors" checked={tunnel} onChange={setTunnel} />
        </div>
      )}
    </div>
  )
}
