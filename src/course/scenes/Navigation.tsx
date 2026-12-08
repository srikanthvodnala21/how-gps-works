import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Segmented, Toggle } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, gauss, DEG } from '../gps'
import { LAND } from './Orbits'

const MODES = ['latlon', 'projection', 'mapmatch', 'routing', 'traffic', 'timing'] as const
const GW = 22
const GH = 12

/** grid road network with some blocked cells; returns explored order and path for Dijkstra or A*. */
function search(astar: boolean, start: [number, number], goal: [number, number], blocked: Set<string>) {
  const key = (x: number, y: number) => `${x},${y}`
  const dist = new Map<string, number>([[key(...start), 0]])
  const prev = new Map<string, string>()
  const open: [number, number, number][] = [[0, ...start]]
  const seen: [number, number][] = []
  const done = new Set<string>()
  const hfn = (x: number, y: number) => (astar ? Math.abs(x - goal[0]) + Math.abs(y - goal[1]) : 0)
  while (open.length) {
    open.sort((a, b) => a[0] - b[0])
    const [, x, y] = open.shift()!
    const k = key(x, y)
    if (done.has(k)) continue
    done.add(k)
    seen.push([x, y])
    if (x === goal[0] && y === goal[1]) break
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx
      const ny = y + dy
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH || blocked.has(key(nx, ny))) continue
      const nd = dist.get(k)! + 1
      if (nd < (dist.get(key(nx, ny)) ?? Infinity)) {
        dist.set(key(nx, ny), nd)
        prev.set(key(nx, ny), k)
        open.push([nd + hfn(nx, ny), nx, ny])
      }
    }
  }
  const path: [number, number][] = []
  let c: string | undefined = key(...goal)
  while (c) {
    const [a, b] = c.split(',').map(Number)
    path.unshift([a, b])
    c = prev.get(c)
  }
  return { seen, path }
}

export default function Navigation({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'latlon'
  const [algo, setAlgo] = useState<'dijkstra' | 'astar'>('dijkstra')
  const [jam, setJam] = useState(true)
  const [spoof, setSpoof] = useState(false)
  const blocked = useMemo(() => {
    const s = new Set<string>()
    for (let y = 1; y < 10; y++) s.add(`10,${y}`)
    for (let x = 4; x < 9; x++) s.add(`${x},7`)
    for (let x = 13; x < 18; x++) s.add(`${x},3`)
    return s
  }, [])
  const res = useMemo(() => search(algo === 'astar', [2, 5], [19, 6], blocked), [algo, blocked])
  const noisy = useMemo(() => {
    const r = rng(12)
    return [...Array(40)].map((_, i) => [i / 39 + gauss(r) * 0.012, gauss(r) * 0.05] as [number, number])
  }, [])

  return (
    <div>
      <Canvas
        height={420}
        deps={[mode, algo, jam, spoof]}
        label="From position to navigation: latitude and longitude, map projections, map matching, route search with Dijkstra and A-star, live traffic, and GPS as a time source with jamming and spoofing risks"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          if (mode === 'latlon') {
            const cx = w * 0.3
            const cy = h / 2
            const R = Math.min(h * 0.4, w * 0.24)
            const rot = lt * 0.3
            ctx.fillStyle = '#1e3a8a'
            ctx.beginPath()
            ctx.arc(cx, cy, R, 0, Math.PI * 2)
            ctx.fill()
            const tilt = 20 * DEG
            const P = (la: number, lo: number): [number, number, number] => {
              const x = Math.cos(la * DEG) * Math.sin(lo * DEG - rot)
              const y = Math.sin(la * DEG)
              const z = Math.cos(la * DEG) * Math.cos(lo * DEG - rot)
              const y2 = y * Math.cos(tilt) - z * Math.sin(tilt) * -1
              const z2 = z * Math.cos(tilt) - y * Math.sin(tilt)
              return [cx + x * R, cy - y2 * R, z2]
            }
            const line = (pts: [number, number, number][], col: string, lw = 1) => {
              ctx.strokeStyle = col
              ctx.lineWidth = lw
              ctx.beginPath()
              let pen = false
              pts.forEach(([x, y, z]) => {
                if (z < 0) {
                  pen = false
                  return
                }
                if (pen) ctx.lineTo(x, y)
                else ctx.moveTo(x, y)
                pen = true
              })
              ctx.stroke()
            }
            for (let la = -60; la <= 60; la += 30) line([...Array(73)].map((_, i) => P(la, i * 5)), alpha('#ffffff', la === 0 ? 0.6 : 0.25), la === 0 ? 2 : 1)
            for (let lo = 0; lo < 360; lo += 30) line([...Array(37)].map((_, i) => P(-90 + i * 5, lo)), alpha('#ffffff', lo === 0 ? 0.6 : 0.25), lo === 0 ? 2 : 1)
            LAND.forEach((poly) => {
              const pts = poly.map(([lo, la]) => P(la, lo))
              if (pts.every((q) => q[2] > 0)) {
                ctx.fillStyle = alpha(p.good, 0.55)
                ctx.beginPath()
                pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
                ctx.closePath()
                ctx.fill()
              }
            })
            const me = P(17.385, 78.4867)
            if (me[2] > 0) glowDot(ctx, me[0], me[1], 6, p.warn)
            const rx = w * 0.6
            text(ctx, 'Latitude and longitude', rx, 50, p.text, 15, 'left', 750)
            ;['Latitude: degrees north/south of the equator.', 'Longitude: degrees east/west of Greenwich.', 'GPS reports them on the WGS 84 ellipsoid.'].forEach((l, i) => text(ctx, l, rx, 82 + i * 19, p.muted, 11.5, 'left'))
            mono(ctx, '17.38500° N, 78.48670° E', rx, 160, p.warn, 14, 'left')
            const rows: [string, string][] = [['17.4°', '~11 km'], ['17.39°', '~1.1 km'], ['17.385°', '~110 m'], ['17.3850°', '~11 m'], ['17.38500°', '~1.1 m']]
            rows.forEach(([a, b], i) => {
              mono(ctx, a, rx, 196 + i * 22, p.text, 12, 'left')
              text(ctx, b, rx + 120, 196 + i * 22, p.muted, 11.5, 'left')
            })
            text(ctx, 'decimal places → precision', rx, 318, p.muted, 10.5, 'left', 700)
            return
          }
          if (mode === 'projection') {
            const L = 20
            const W = w - 40
            const T = 20
            const H = h - 80
            const latMax = 80
            const merc = (la: number) => Math.log(Math.tan(Math.PI / 4 + (la * DEG) / 2))
            const mMax = merc(latMax)
            const X = (lo: number) => L + ((lo + 180) / 360) * W
            const Y = (la: number) => T + H / 2 - (merc(Math.max(-latMax, Math.min(latMax, la))) / mMax) * (H / 2)
            ctx.fillStyle = alpha(p.accent, 0.06)
            ctx.fillRect(L, T, W, H)
            ctx.fillStyle = alpha(p.good, 0.25)
            LAND.forEach((poly) => {
              ctx.beginPath()
              poly.forEach(([lo, la], i) => (i ? ctx.lineTo(X(lo), Y(la)) : ctx.moveTo(X(lo), Y(la))))
              ctx.closePath()
              ctx.fill()
            })
            const pulse = 0.85 + 0.15 * Math.sin(lt * 2)
            for (let la = -60; la <= 75; la += 30) for (let lo = -150; lo <= 150; lo += 60) {
              const r = 6 * pulse
              const ry = Y(la + r) - Y(la - r)
              const rx = (r / 360) * W / Math.cos(la * DEG) * Math.cos(la * DEG)
              ctx.strokeStyle = p.bad
              ctx.lineWidth = 1.5
              ctx.beginPath()
              ctx.ellipse(X(lo), Y(la), Math.abs(rx) / Math.cos(la * DEG), Math.abs(ry) / 2, 0, 0, Math.PI * 2)
              ctx.stroke()
            }
            text(ctx, 'Web maps use the Mercator projection: shapes and angles stay correct locally (good for navigation),', w / 2, T + H + 22, p.text, 12, 'center', 650)
            text(ctx, 'but sizes grow towards the poles. The red circles are all the same size on the real globe; Greenland looks as big as Africa.', w / 2, T + H + 42, p.muted, 11.5)
            return
          }
          if (mode === 'mapmatch') {
            const L = 60
            const R = w - 60
            const y0 = h / 2
            const road = (f: number): [number, number] => [L + (R - L) * f, y0 + Math.sin(f * Math.PI * 2) * 60]
            ctx.strokeStyle = p.surface2
            ctx.lineWidth = 22
            ctx.lineCap = 'round'
            ctx.beginPath()
            for (let i = 0; i <= 100; i++) {
              const [x, y] = road(i / 100)
              if (i) ctx.lineTo(x, y)
              else ctx.moveTo(x, y)
            }
            ctx.stroke()
            ctx.strokeStyle = p.muted
            ctx.lineWidth = 1
            ctx.setLineDash([8, 8])
            ctx.stroke()
            ctx.setLineDash([])
            ctx.lineCap = 'butt'
            const k = Math.min(noisy.length, Math.floor(lt * 8))
            noisy.slice(0, k).forEach(([f, off]) => {
              const [x, y] = road(Math.max(0, Math.min(1, f)))
              const nx = x
              const ny = y + off * (R - L) * 0.6
              ctx.fillStyle = alpha(p.bad, 0.7)
              ctx.beginPath()
              ctx.arc(nx, ny, 3, 0, Math.PI * 2)
              ctx.fill()
              if (lt > 5.5) {
                ctx.strokeStyle = alpha(p.good, 0.5)
                ctx.beginPath()
                ctx.moveTo(nx, ny)
                ctx.lineTo(x, y)
                ctx.stroke()
                glowDot(ctx, x, y, 3, p.good)
              }
            })
            text(ctx, 'Raw fixes (red) wander off the road. Map matching snaps them to the most likely road (green),', w / 2, h - 44, p.text, 12, 'center', 650)
            text(ctx, 'using the road network, your direction of travel and which turns are actually possible (often a hidden Markov model).', w / 2, h - 24, p.muted, 11.5)
            return
          }
          if (mode === 'routing') {
            const cs = Math.min((w - 40) / GW, (h - 70) / GH)
            const ox = (w - GW * cs) / 2
            const oy = 16
            for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
              ctx.fillStyle = blocked.has(`${x},${y}`) ? p.text : p.surface2
              ctx.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs - 2)
            }
            const k = Math.min(res.seen.length, Math.floor(lt * 30))
            res.seen.slice(0, k).forEach(([x, y]) => {
              ctx.fillStyle = alpha(p.accent2, 0.35)
              ctx.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs - 2)
            })
            if (k >= res.seen.length) {
              ctx.strokeStyle = p.warn
              ctx.lineWidth = 4
              ctx.beginPath()
              res.path.forEach(([x, y], i) => (i ? ctx.lineTo(ox + (x + 0.5) * cs, oy + (y + 0.5) * cs) : ctx.moveTo(ox + (x + 0.5) * cs, oy + (y + 0.5) * cs)))
              ctx.stroke()
            }
            glowDot(ctx, ox + 2.5 * cs, oy + 5.5 * cs, 7, p.good)
            glowDot(ctx, ox + 19.5 * cs, oy + 6.5 * cs, 7, p.bad)
            text(ctx, `${algo === 'astar' ? 'A*' : 'Dijkstra'}: explored ${k} intersections${k >= res.seen.length ? `, route ${res.path.length - 1} blocks` : '…'}`, w / 2, oy + GH * cs + 22, p.text, 13, 'center', 750)
            text(ctx, algo === 'astar' ? 'A* also uses the straight-line distance to the goal, so it explores towards it first.' : 'Dijkstra grows outward in every direction until it reaches the goal: correct, but wasteful.', w / 2, oy + GH * cs + 42, p.muted, 11.5)
            return
          }
          if (mode === 'traffic') {
            const A: [number, number] = [70, h / 2]
            const B: [number, number] = [w - 70, h / 2]
            const top: [number, number][] = [A, [w * 0.3, 90], [w * 0.7, 90], B]
            const mid: [number, number][] = [A, [w * 0.35, h / 2], [w * 0.65, h / 2], B]
            const routes: [string, [number, number][], number, number][] = [
              ['highway', mid, 18, jam ? 12 : 70],
              ['ring road', top, 24, 55],
            ]
            const times = routes.map(([, , km, v]) => (km / v) * 60)
            const best = times[0] <= times[1] ? 0 : 1
            routes.forEach(([n, pts, km, v], i) => {
              const col = v < 20 ? p.bad : v < 45 ? p.warn : p.good
              ctx.strokeStyle = col
              ctx.lineWidth = i === best ? 9 : 5
              ctx.beginPath()
              pts.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
              ctx.stroke()
              const [mx, my] = pts[1]
              text(ctx, `${n}: ${km} km at ${v} km/h → ${times[i].toFixed(0)} min${i === best ? '  ✓ fastest' : ''}`, (mx + pts[2][0]) / 2, my - 18, i === best ? p.text : p.muted, 12, 'center', i === best ? 750 : 600)
            })
            const r = rng(3)
            for (let i = 0; i < 26; i++) {
              const f = (r() + lt * 0.03 * (jam ? 0.2 : 1)) % 1
              const x = A[0] + (B[0] - A[0]) * f
              if (x > w * 0.35 && x < w * 0.65) glowDot(ctx, x, h / 2 + (r() - 0.5) * 6, 2.5, p.text)
            }
            glowDot(ctx, A[0], A[1], 7, p.good)
            glowDot(ctx, B[0], B[1], 7, p.bad)
            text(ctx, 'Live traffic: phones running navigation apps anonymously report their speed.', w / 2, h - 44, p.text, 12, 'center', 650)
            text(ctx, 'Slow phones on a road = a jam, so the ETA and best route update in real time.', w / 2, h - 24, p.muted, 11.5)
            return
          }
          // timing & spoofing
          const users: [string, string][] = [['mobile networks', 'cell towers sync to GPS time'], ['stock exchanges', 'timestamp every trade'], ['power grids', 'phase measurements across regions'], ['data centres', 'clock sync for databases'], ['aviation & shipping', 'navigation, collision avoidance']]
          users.forEach(([a, b], i) => {
            const y = 50 + i * 38
            ctx.fillStyle = alpha(p.accent, 0.1)
            rrect(ctx, 20, y - 14, w * 0.45, 30, 8)
            ctx.fill()
            text(ctx, a, 34, y + 1, p.text, 12, 'left', 700)
            text(ctx, b, 34 + 150, y + 1, p.muted, 11, 'left')
          })
          const rx = w * 0.53
          text(ctx, spoof ? 'Spoofing: fake signals' : 'Normal reception', rx, 50, spoof ? p.bad : p.good, 14, 'left', 750)
          const cx = rx + 90
          const cy = 170
          glowDot(ctx, cx, cy, 7, p.text)
          const real: [number, number] = [cx + Math.sin(lt * 0.5) * 2, cy]
          const fake: [number, number] = [cx + Math.min(120, lt * 25), cy - Math.min(60, lt * 12)]
          const shown = spoof ? fake : real
          glowDot(ctx, shown[0], shown[1], 6, spoof ? p.bad : p.good)
          text(ctx, spoof ? 'reported position drifts away' : 'reported position', shown[0] + 10, shown[1] - 12, spoof ? p.bad : p.good, 11, 'left', 700)
          ;['GPS signals are extremely weak, so a cheap jammer', 'can drown them out, and a spoofer can broadcast', 'fake ones. Defences: Galileo’s signal', 'authentication (OSNMA), multi-antenna', 'receivers and cross-checks against other sensors.'].forEach((l, i) => text(ctx, l, rx, 250 + i * 19, p.muted, 11.5, 'left'))
          text(ctx, 'GPS is also the world’s clock: many systems depend on its time far more than on its positions.', 20, h - 22, p.text, 12, 'left', 650)
        }}
      />
      {mode === 'routing' && (
        <div className="border-t border-line px-4 py-4">
          <Segmented value={algo} onChange={(v) => { setAlgo(v); clock.restart() }} options={[{ value: 'dijkstra', label: 'Dijkstra' }, { value: 'astar', label: 'A* (heuristic)' }]} />
        </div>
      )}
      {mode === 'traffic' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Accident jam on the highway" checked={jam} onChange={setJam} />
        </div>
      )}
      {mode === 'timing' && (
        <div className="border-t border-line px-4 py-4">
          <Toggle label="Spoofer active" checked={spoof} onChange={(v) => { setSpoof(v); clock.restart() }} />
        </div>
      )}
    </div>
  )
}
