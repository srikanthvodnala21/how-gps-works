/** Shared helpers for the GPS course scenes. */

const hex = (h: string): [number, number, number] => {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]
}
export function alpha(c: string, a: number) {
  const A = hex(c)
  return `rgba(${A[0]},${A[1]},${A[2]},${a})`
}
export function mix(a: string, b: string, t: number) {
  const A = hex(a)
  const B = hex(b)
  return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`
}

export const C = 299_792_458 // m/s
export const R_EARTH = 6371 // km
export const GPS_ALT = 20_200 // km
export const DEG = Math.PI / 180

/** Simplified GPS constellation: 6 planes (A–F) × 4 satellites, 55° inclination. */
export interface Sat { plane: number; slot: number; raan: number; u0: number }
export const SATS: Sat[] = [...Array(24)].map((_, i) => {
  const plane = Math.floor(i / 4)
  const slot = i % 4
  return { plane, slot, raan: plane * 60 * DEG, u0: (slot * 90 + plane * 15) * DEG }
})

/** Earth-centred inertial position (unit: Earth radii) at time t in hours. */
export function satPos(s: Sat, hours: number, inc = 55 * DEG): [number, number, number] {
  const r = (R_EARTH + GPS_ALT) / R_EARTH
  const u = s.u0 + (hours / 11.967) * 2 * Math.PI
  const x = Math.cos(u)
  const y = Math.sin(u)
  // rotate by inclination about x, then by RAAN about z
  const y1 = y * Math.cos(inc)
  const z1 = y * Math.sin(inc)
  return [r * (x * Math.cos(s.raan) - y1 * Math.sin(s.raan)), r * (x * Math.sin(s.raan) + y1 * Math.cos(s.raan)), r * z1]
}

/** Sub-satellite point (lat, lon in degrees) accounting for Earth rotation. */
export function subPoint(s: Sat, hours: number): [number, number] {
  const [x, y, z] = satPos(s, hours)
  const r = Math.hypot(x, y, z)
  const lat = Math.asin(z / r) / DEG
  let lon = Math.atan2(y, x) / DEG - (hours / 23.934) * 360
  lon = ((((lon + 180) % 360) + 360) % 360) - 180
  return [lat, lon]
}

/** Elevation (degrees) of a satellite seen from an observer at (lat, lon) degrees, at time hours. */
export function elevation(s: Sat, hours: number, lat: number, lon: number): number {
  const rot = (hours / 23.934) * 2 * Math.PI
  const la = lat * DEG
  const lo = lon * DEG + rot
  const o: [number, number, number] = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]
  const p = satPos(s, hours)
  const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
  const dl = Math.hypot(d[0], d[1], d[2])
  const dot = (d[0] * o[0] + d[1] * o[1] + d[2] * o[2]) / dl
  return Math.asin(dot) / DEG
}

/** Azimuth (degrees from north, clockwise) of a satellite from an observer. */
export function azimuth(s: Sat, hours: number, lat: number, lon: number): number {
  const rot = (hours / 23.934) * 2 * Math.PI
  const la = lat * DEG
  const lo = lon * DEG + rot
  const o: [number, number, number] = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]
  const east: [number, number, number] = [-Math.sin(lo), Math.cos(lo), 0]
  const north: [number, number, number] = [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)]
  const p = satPos(s, hours)
  const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]]
  const e = d[0] * east[0] + d[1] * east[1] + d[2] * east[2]
  const n = d[0] * north[0] + d[1] * north[1] + d[2] * north[2]
  return ((Math.atan2(e, n) / DEG) + 360) % 360
}

/**
 * 2-D position + clock-bias solver (Gauss–Newton least squares).
 * sats: [x, y], pr: measured pseudoranges (true range + bias). Returns iterate history of [x, y, b].
 */
export function solve2D(sats: [number, number][], pr: number[], start: [number, number, number], iters = 6): [number, number, number][] {
  const hist: [number, number, number][] = [start]
  let [x, y, b] = start
  for (let k = 0; k < iters; k++) {
    // normal equations JᵀJ Δ = Jᵀr for unknowns (x, y, b)
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    const g = [0, 0, 0]
    sats.forEach(([sx, sy], i) => {
      const d = Math.hypot(x - sx, y - sy) || 1e-9
      const J = [(x - sx) / d, (y - sy) / d, 1]
      const r = pr[i] - (d + b)
      for (let a = 0; a < 3; a++) {
        g[a] += J[a] * r
        for (let c = 0; c < 3; c++) A[a][c] += J[a] * J[c]
      }
    })
    const D = solve3(A, g)
    if (!D) break
    x += D[0]
    y += D[1]
    b += D[2]
    hist.push([x, y, b])
  }
  return hist
}

function solve3(A: number[][], g: number[]): number[] | null {
  const M = A.map((r, i) => [...r, g[i]])
  for (let c = 0; c < 3; c++) {
    let p = c
    for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    if (Math.abs(M[p][c]) < 1e-12) return null
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < 3; r++) {
      if (r === c) continue
      const f = M[r][c] / M[c][c]
      for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]
    }
  }
  return [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]]
}

/** Deterministic ±1 pseudo-random chip sequence (a stand-in for a C/A Gold code). */
export function prnCode(seed: number, n = 63): number[] {
  let s = seed * 9301 + 49297
  return [...Array(n)].map(() => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return (s >> 16) & 1 ? 1 : -1
  })
}

/** Gaussian noise from a seeded generator. */
export function gauss(r: () => number) {
  const u = Math.max(1e-9, r())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())
}
