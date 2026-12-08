import { useEffect, useState, useSyncExternalStore } from 'react'
import { COURSE } from '../course'

export type Theme = 'dark' | 'light'
const listeners = new Set<() => void>()
const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t
  try {
    localStorage.setItem(`${COURSE.id}-theme`, t)
  } catch {
    /* storage may be unavailable */
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0a0c16' : '#f6f7fb')
  listeners.forEach((l) => l())
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getTheme,
    () => 'dark',
  )
}

export interface Palette {
  bg: string; surface: string; surface2: string; border: string; text: string; muted: string
  accent: string; accent2: string; good: string; bad: string; warn: string; grid: string; axis: string
  c1: string; c2: string; c3: string; c4: string; c5: string; c6: string
  dark: boolean
}

function readPalette(): Palette {
  const s = getComputedStyle(document.documentElement)
  const v = (n: string) => s.getPropertyValue(n).trim()
  return {
    bg: v('--bg'), surface: v('--surface'), surface2: v('--surface-2'), border: v('--border'), text: v('--text'), muted: v('--muted'),
    accent: v('--accent'), accent2: v('--accent-2'), good: v('--good'), bad: v('--bad'), warn: v('--warn'), grid: v('--grid'), axis: v('--axis'),
    c1: v('--c1'), c2: v('--c2'), c3: v('--c3'), c4: v('--c4'), c5: v('--c5'), c6: v('--c6'),
    dark: getTheme() === 'dark',
  }
}

/** Resolved theme colours for canvas drawing; refreshes when the theme changes. */
export function usePalette(): Palette {
  const theme = useTheme()
  const [p, setP] = useState<Palette>(readPalette)
  useEffect(() => {
    setP(readPalette())
  }, [theme])
  return p
}
