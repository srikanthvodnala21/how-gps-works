import { useMemo, useState } from 'react'
import { Canvas, rrect, text, mono, glowDot } from '../../kit/Canvas'
import { Slider } from '../../kit/controls'
import { useStepClock, rng } from '../../kit/anim'
import type { SceneProps } from '../../kit/types'
import { alpha, prnCode, gauss } from '../gps'

const MODES = ['message', 'lightspeed', 'clocks', 'codes', 'correlate', 'noise'] as const
const N = 63

export default function Signals({ step }: SceneProps) {
  const clock = useStepClock(step)
  const mode = MODES[step] ?? 'message'
  const [err, setErr] = useState(100)
  const codes = useMemo(() => [prnCode(3), prnCode(11), prnCode(29)], [])
  const delay = 22
  const noise = useMemo(() => {
    const r = rng(5)
    return [...Array(N * 2000)].map(() => gauss(r))
  }, [])

  return (
    <div>
      <Canvas
        height={410}
        deps={[mode, err]}
        label="GPS signals: what a satellite broadcasts, travel time at the speed of light, atomic clocks, pseudo-random codes, correlation and pulling a signal out of noise"
        draw={({ ctx, w, h, t, p }) => {
          const lt = clock.local(t)
          const wave = (code: number[], x0: number, y0: number, cw: number, amp: number, col: string, shift = 0, len = code.length) => {
            ctx.strokeStyle = col
            ctx.lineWidth = 2
            ctx.beginPath()
            for (let i = 0; i < len; i++) {
              const v = code[(((i - shift) % code.length) + code.length) % code.length]
              const y = y0 - v * amp
              if (i === 0) ctx.moveTo(x0, y)
              else ctx.lineTo(x0 + i * cw, y)
              ctx.lineTo(x0 + (i + 1) * cw, y)
            }
            ctx.stroke()
          }
          if (mode === 'message') {
            const sx = w * 0.15
            const sy = 70
            ctx.fillStyle = p.accent
            ctx.fillRect(sx - 6, sy - 6, 12, 12)
            ctx.fillStyle = alpha(p.accent2, 0.8)
            ctx.fillRect(sx - 26, sy - 4, 16, 8)
            ctx.fillRect(sx + 10, sy - 4, 16, 8)
            text(ctx, 'satellite G12', sx, sy - 22, p.text, 12, 'center', 700)
            const fields: [string, string, string][] = [
              ['who', '“I am satellite 12” (its own PRN code)', p.c1],
              ['when', 'time of transmission: 10:42:07.000 000 000', p.c2],
              ['where', 'ephemeris: my exact orbit for the next ~4 hours', p.c3],
              ['health', 'clock corrections, satellite status', p.c4],
              ['almanac', 'rough orbits of all other satellites', p.c5],
            ]
            fields.forEach(([k, v, col], i) => {
              const y = 130 + i * 44
              const f = Math.min(1, Math.max(0, (lt - i * 0.5) / 0.8))
              if (f <= 0) return
              ctx.globalAlpha = f
              ctx.fillStyle = alpha(col, 0.12)
              ctx.strokeStyle = col
              rrect(ctx, 30, y - 16, w - 60, 34, 8)
              ctx.fill()
              ctx.stroke()
              text(ctx, k, 46, y + 1, col, 12, 'left', 750)
              text(ctx, v, 140, y + 1, p.text, 12, 'left', 600)
              ctx.globalAlpha = 1
            })
            text(ctx, 'Broadcast nonstop at only 50 bits per second, about 1,575 MHz (L1).', w * 0.32, sy - 4, p.muted, 11.5, 'left', 650)
            text(ctx, 'The time stamp and position together let a receiver work out how far away the satellite is.', w * 0.32, sy + 16, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'lightspeed') {
            const L = 60
            const R = w - 60
            const y = 120
            text(ctx, 'satellite', L, y - 30, p.text, 12, 'center', 700)
            text(ctx, 'you', R, y - 30, p.text, 12, 'center', 700)
            glowDot(ctx, L, y, 7, p.accent)
            glowDot(ctx, R, y, 7, p.accent2)
            const f = (lt % 2.5) / 2.5
            ctx.strokeStyle = alpha(p.accent, 0.4)
            ctx.beginPath()
            ctx.moveTo(L, y)
            ctx.lineTo(R, y)
            ctx.stroke()
            glowDot(ctx, L + (R - L) * f, y, 5, p.warn)
            mono(ctx, `${(f * 67.4).toFixed(1)} ms`, L + (R - L) * f, y + 22, p.warn, 11)
            text(ctx, '20,200 km straight up → 67 milliseconds at the speed of light (300,000 km/s)', w / 2, y + 60, p.text, 13, 'center', 700)
            const m = (err * 1e-9) * 299_792_458
            text(ctx, `A timing error of ${err} ns`, w / 2, 230, p.text, 14, 'center', 750)
            text(ctx, `→ a distance error of ${m < 1000 ? m.toFixed(1) + ' m' : (m / 1000).toFixed(2) + ' km'}`, w / 2, 258, m < 10 ? p.good : p.bad, 16, 'center', 800)
            const bw = Math.min(w - 120, (m / 3000) * (w - 120))
            ctx.fillStyle = alpha(m < 10 ? p.good : p.bad, 0.5)
            rrect(ctx, 60, 280, Math.max(3, bw), 14, 4)
            ctx.fill()
            text(ctx, 'Every nanosecond (billionth of a second) = 30 cm. GPS needs clocks accurate to a few nanoseconds.', w / 2, h - 26, p.muted, 11.5)
            return
          }
          if (mode === 'clocks') {
            const rows: [string, number, string][] = [
              ['caesium / rubidium atomic clock (satellite)', 1e-13, p.good],
              ['temperature-compensated quartz (phone)', 1e-6, p.bad],
            ]
            const days = (lt * 0.6) % 4
            rows.forEach(([n, drift, col], i) => {
              const y = 80 + i * 110
              text(ctx, n, 30, y, p.text, 13, 'left', 750)
              const s = drift * days * 86400
              const metres = s * 299_792_458
              mono(ctx, `drift after ${days.toFixed(1)} days: ${s < 1e-6 ? (s * 1e9).toFixed(2) + ' ns' : (s * 1e3).toFixed(1) + ' ms'}`, 30, y + 26, col, 12, 'left')
              mono(ctx, `= ${metres < 1000 ? metres.toFixed(1) + ' m' : (metres / 1000).toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' km'} of range error`, 30, y + 48, col, 12, 'left')
              const cx = w - 90
              ctx.strokeStyle = col
              ctx.lineWidth = 2
              ctx.beginPath()
              ctx.arc(cx, y + 20, 32, 0, Math.PI * 2)
              ctx.stroke()
              const a = lt * 2 * Math.PI * (i ? 1.07 : 1)
              ctx.beginPath()
              ctx.moveTo(cx, y + 20)
              ctx.lineTo(cx + Math.sin(a) * 26, y + 20 - Math.cos(a) * 26)
              ctx.stroke()
            })
            text(ctx, 'Satellites carry several atomic clocks, steered from the ground to within nanoseconds of GPS time.', 30, 310, p.text, 12, 'left', 650)
            text(ctx, 'Your phone’s cheap clock is far too poor, but that is fine: the receiver solves for its own clock error (chapter 3).', 30, 334, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'codes') {
            const cw = (w - 160) / N
            ;['G03', 'G11', 'G29'].forEach((n, i) => {
              const y = 80 + i * 90
              text(ctx, n, 30, y, [p.c1, p.c2, p.c3][i], 13, 'left', 750)
              wave(codes[i], 90, y, cw, 18, [p.c1, p.c2, p.c3][i])
            })
            text(ctx, 'Each satellite repeats its own pseudo-random code: 1,023 “chips”, 1,000 times a second (shown shortened).', 30, 330, p.text, 12, 'left', 650)
            text(ctx, 'All satellites share one frequency; the codes are nearly uncorrelated, so a receiver can pick out each one (CDMA).', 30, 354, p.muted, 11.5, 'left')
            return
          }
          if (mode === 'correlate') {
            const cw = (w - 160) / N
            const shift = Math.floor(lt * 4) % N
            text(ctx, 'received from G03 (arrives late)', 30, 46, p.text, 12, 'left', 700)
            wave(codes[0], 90, 80, cw, 16, p.c1, delay)
            text(ctx, `receiver’s copy, shifted by ${shift} chips`, 30, 124, p.text, 12, 'left', 700)
            wave(codes[0], 90, 158, cw, 16, shift === delay ? p.good : p.accent2, shift)
            const corr = (s: number) => codes[0].reduce((a, v, i) => a + v * codes[0][(((i - s + delay) % N) + N) % N], 0) / N
            const T0 = 210
            const B = h - 50
            ctx.strokeStyle = p.axis
            ctx.beginPath()
            ctx.moveTo(90, B)
            ctx.lineTo(90 + N * cw, B)
            ctx.stroke()
            for (let s = 0; s <= shift; s++) {
              const c = corr(s)
              ctx.fillStyle = s === delay ? p.good : alpha(p.accent2, 0.6)
              const hh = Math.max(1, c * (B - T0))
              ctx.fillRect(90 + s * cw, B - hh, Math.max(1, cw - 1), hh)
            }
            text(ctx, 'match strength', 30, T0 + 6, p.muted, 10.5, 'left', 700)
            if (shift >= delay) text(ctx, `Peak at ${delay} chips → that delay is the signal’s travel time (plus the receiver clock error).`, 90 + delay * cw + 10, T0 + 6, p.good, 11.5, 'left', 700)
            return
          }
          // noise
          const reps = Math.min(2000, 1 + Math.floor(lt * lt * 120))
          const cw = (w - 120) / N
          text(ctx, 'raw received signal: the GPS signal is ~100× weaker than the background noise', 30, 40, p.text, 12, 'left', 700)
          ctx.strokeStyle = alpha(p.muted, 0.7)
          ctx.lineWidth = 1
          ctx.beginPath()
          for (let i = 0; i < N; i++) {
            const v = codes[0][i] * 0.1 + noise[i]
            const y = 110 - v * 22
            if (i) ctx.lineTo(60 + i * cw, y)
            else ctx.moveTo(60, y)
          }
          ctx.stroke()
          text(ctx, `averaged over ${reps} repetitions of the code${reps >= 2000 ? ' (a real receiver uses thousands)' : ''}`, 30, 190, p.text, 12, 'left', 700)
          ctx.strokeStyle = p.accent
          ctx.lineWidth = 2
          ctx.beginPath()
          for (let i = 0; i < N; i++) {
            let s = 0
            for (let k = 0; k < reps; k++) s += codes[0][i] * 0.1 + noise[k * N + i] * 1
            const v = s / reps
            const y = 270 - v * 220
            if (i) ctx.lineTo(60 + i * cw, Math.max(200, Math.min(340, y)))
            else ctx.moveTo(60, Math.max(200, Math.min(340, y)))
          }
          ctx.stroke()
          text(ctx, 'Noise is random and averages away; the repeating code adds up. That “processing gain” lets a phone hear a satellite 20,000 km away.', 30, h - 22, p.muted, 11, 'left')
        }}
      />
      {mode === 'lightspeed' && (
        <div className="border-t border-line px-4 py-4">
          <Slider label="Clock error" value={err} min={1} max={10000} step={1} onChange={setErr} unit="ns" />
        </div>
      )}
    </div>
  )
}
