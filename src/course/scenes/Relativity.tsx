import { useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider, Toggle } from '../../kit/controls'
import { useStepClock } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, mix } from '../gps'

const MODES = ['speed', 'gravity', 'net', 'drift', 'fix', 'test'] as const

export default function Relativity({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'speed'
  const [hours, setHours] = useState(6)
  const [corrected, setCorrected] = useState(false)

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, hours, corrected]}
        label="Relativity in GPS: moving clocks tick slower, clocks higher in gravity tick faster, the net 38 microseconds per day, the drift it would cause and how it is corrected"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const dial = (cx: number, cy: number, r: number, a: number, col: string, label: string) => {
            ctx.fillStyle = p.surface2
            ctx.strokeStyle = col
            ctx.lineWidth = 3
            ctx.beginPath()
            ctx.arc(cx, cy, r, 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
            for (let i = 0; i < 12; i++) {
              const b = (i / 12) * Math.PI * 2
              ctx.strokeStyle = p.muted
              ctx.lineWidth = 1.5
              ctx.beginPath()
              ctx.moveTo(cx + Math.sin(b) * r * 0.82, cy - Math.cos(b) * r * 0.82)
              ctx.lineTo(cx + Math.sin(b) * r * 0.94, cy - Math.cos(b) * r * 0.94)
              ctx.stroke()
            }
            ctx.strokeStyle = col
            ctx.lineWidth = 3
            ctx.beginPath()
            ctx.moveTo(cx, cy)
            ctx.lineTo(cx + Math.sin(a) * r * 0.75, cy - Math.cos(a) * r * 0.75)
            ctx.stroke()
            text(ctx, label, cx, cy + r + 18, col, 12, 'center', 750)
          }
          if (mode === 'speed' || mode === 'gravity') {
            const sp = mode === 'speed'
            const base = lt * 1.2
            // exaggerated rate difference so it is visible
            const k = sp ? -0.06 : 0.12
            dial(w * 0.25, 150, 70, base, p.accent2, 'clock on the ground')
            dial(w * 0.62, 150, 70, base * (1 + k), sp ? p.c4 : p.c3, sp ? 'clock moving at 3.9 km/s' : 'clock 20,200 km up')
            if (sp) {
              const x = w * 0.62 + Math.sin(lt * 2) * 30
              glowDot(ctx, x, 60, 4, p.c4)
              text(ctx, '→ →', x + 20, 62, p.c4, 11, 'left', 700)
            }
            text(ctx, sp ? 'Special relativity: a moving clock ticks slower.' : 'General relativity: clocks deeper in gravity tick slower, so the high clock runs faster.', 30, 290, p.text, 13, 'left', 750)
            text(ctx, sp ? 'At orbital speed the satellite clock loses about 7 microseconds per day compared with the ground.' : 'Gravity at GPS altitude is ~4× weaker; the satellite clock gains about 45 microseconds per day.', 30, 314, sp ? p.bad : p.good, 12, 'left', 700)
            text(ctx, '(The difference shown on the dials is exaggerated hugely so you can see it.)', 30, 340, p.muted, 11, 'left')
            return
          }
          if (mode === 'net') {
            const L = 120
            const Z = w / 2
            const sc = (w / 2 - 80) / 50
            const bars: [string, number, string][] = [
              ['speed (special)', -7, p.bad],
              ['gravity (general)', 45, p.good],
              ['net', 38, p.accent],
            ]
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(Z, 50)
            ctx.lineTo(Z, 270)
            ctx.stroke()
            bars.forEach(([n, v, col], i) => {
              const y = 70 + i * 70
              const f = Math.min(1, Math.max(0, (lt - i * 0.6) / 0.8))
              text(ctx, n, L, y + 16, p.text, 12.5, 'right', 700)
              ctx.fillStyle = col
              const bw = v * sc * f
              rrect(ctx, Math.min(Z, Z + bw), y, Math.abs(bw), 32, 6)
              ctx.fill()
              mono(ctx, `${v > 0 ? '+' : ''}${v} µs/day`, Z + bw + (v > 0 ? 10 : -10), y + 16, col, 12, v > 0 ? 'left' : 'right')
            })
            text(ctx, 'The satellite clock gains about 38 microseconds every day relative to clocks on the ground.', w / 2, 320, p.text, 13, 'center', 700)
            text(ctx, 'That sounds tiny, but recall: 1 microsecond = 300 metres of range.', w / 2, 344, p.muted, 12)
            return
          }
          if (mode === 'drift') {
            const L = 20
            const T = 20
            const W = w - 40
            const H = h - 100
            const span = 30 // km across
            const ppk = Math.min(W, H) / span
            const cx = L + W / 2
            const cy = T + H / 2
            ctx.fillStyle = alpha(p.accent, 0.05)
            ctx.fillRect(L, T, W, H)
            ctx.save()
            ctx.beginPath()
            ctx.rect(L, T, W, H)
            ctx.clip()
            ctx.strokeStyle = alpha(p.muted, 0.35)
            ctx.lineWidth = 2
            for (let k = -20; k <= 20; k += 2) {
              ctx.beginPath()
              ctx.moveTo(cx + k * ppk, T)
              ctx.lineTo(cx + k * ppk, T + H)
              ctx.moveTo(L, cy + k * ppk)
              ctx.lineTo(L + W, cy + k * ppk)
              ctx.stroke()
            }
            ctx.strokeStyle = alpha(p.warn, 0.6)
            ctx.lineWidth = 4
            ctx.beginPath()
            ctx.arc(cx, cy, 11 * ppk, 0, Math.PI * 2)
            ctx.stroke()
            const km = corrected ? 0.005 : (38e-6 / 24) * hours * 299_792.458
            ctx.fillStyle = alpha(p.bad, 0.18)
            ctx.strokeStyle = p.bad
            ctx.lineWidth = 2
            ctx.beginPath()
            ctx.arc(cx, cy, Math.max(4, km * ppk), 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
            ctx.restore()
            glowDot(ctx, cx, cy, 5, p.text)
            text(ctx, 'true position', cx + 8, cy - 10, p.text, 11, 'left', 700)
            text(ctx, 'city grid, roads every 2 km; orange = ring road (~11 km radius)', L + 8, T + 14, p.muted, 10.5, 'left', 650)
            text(ctx, corrected ? `After ${hours} h with relativity corrected: still accurate to metres` : `After ${hours} h without correction: errors of ~${km.toFixed(1)} km`, w / 2, T + H + 30, corrected ? p.good : p.bad, 14, 'center', 750)
            text(ctx, '38 µs/day × speed of light ≈ 11 km of error growth per day. GPS would be useless within minutes.', w / 2, T + H + 54, p.muted, 11.5)
            return
          }
          if (mode === 'fix') {
            text(ctx, 'How engineers correct it', 30, 40, p.text, 15, 'left', 750)
            const rows: [string, string, string][] = [
              ['nominal clock frequency', '10.23 MHz', p.muted],
              ['frequency set before launch', '10.229 999 995 43 MHz', p.accent],
              ['as seen from the ground', '10.23 MHz ✓', p.good],
            ]
            rows.forEach(([a, b, col], i) => {
              const y = 90 + i * 50
              if (lt < i * 0.8) return
              text(ctx, a, 30, y, p.text, 13, 'left', 650)
              mono(ctx, b, w - 40, y, col, 15, 'right')
            })
            const f = Math.min(1, lt / 3)
            ctx.fillStyle = mix(p.bad, p.good, f)
            rrect(ctx, 30, 250, (w - 60) * f, 10, 5)
            ctx.fill()
            ;['Satellite clocks are deliberately slowed by 4.465 parts in 10 billion so that, once relativity speeds them up,', 'they tick at exactly the right rate as seen on Earth. Receivers add a small extra correction because orbits', 'are slightly elliptical (the satellite speeds up and dips lower during each orbit).'].forEach((l, i) => text(ctx, l, 30, 290 + i * 20, p.muted, 11.5, 'left'))
            return
          }
          // test
          const items: [string, string][] = [
            ['1905', 'Einstein: special relativity (moving clocks slow down)'],
            ['1915', 'General relativity (gravity slows clocks)'],
            ['1971', 'Hafele–Keating: atomic clocks flown around the world'],
            ['1977', 'first GPS satellite clock confirms the predicted shift'],
            ['today', 'billions of receivers rely on it every second'],
          ]
          items.forEach(([y, d], i) => {
            if (lt < i * 0.6) return
            const yy = 60 + i * 56
            glowDot(ctx, 60, yy, 7, p.accent)
            if (i < items.length - 1) {
              ctx.strokeStyle = alpha(p.accent, 0.4)
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.moveTo(60, yy + 8)
              ctx.lineTo(60, yy + 48)
              ctx.stroke()
            }
            mono(ctx, y, 84, yy, p.accent, 13, 'left')
            text(ctx, d, 150, yy, p.text, 12.5, 'left', 650)
          })
          text(ctx, 'Your phone’s map is a daily, practical confirmation of Einstein’s theories.', 30, h - 24, p.good, 12.5, 'left', 700)
        }}
      />
      {mode === 'drift' && (
        <div className="flex flex-wrap items-center gap-6 border-t border-line px-4 py-4">
          <div className="min-w-56 flex-1"><Slider label="Time since synchronised" value={hours} min={1} max={24} step={1} onChange={setHours} unit="h" /></div>
          <Toggle label="Relativity corrected" checked={corrected} onChange={setCorrected} />
        </div>
      )}
    </div>
  )
}
