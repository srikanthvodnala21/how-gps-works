import { useSyncExternalStore } from 'react'
import { COURSE } from '../course'

interface State {
  done: Record<string, number>
  best: Record<string, number>
  last?: string
}
const KEY = `${COURSE.id}-progress`
const listeners = new Set<() => void>()
let state: State = load()

function load(): State {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { done: s.done ?? {}, best: s.best ?? {}, last: s.last }
  } catch {
    return { done: {}, best: {} }
  }
}
function save(next: State) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

export const progress = {
  visit: (id: string) => state.last !== id && save({ ...state, last: id }),
  toggle: (id: string) => {
    const done = { ...state.done }
    if (done[id]) delete done[id]
    else done[id] = Date.now()
    save({ ...state, done })
  },
  quiz: (id: string, score: number, total: number) => {
    const frac = score / total
    const best = { ...state.best, [id]: Math.max(frac, state.best[id] ?? 0) }
    const done = frac >= 2 / 3 ? { ...state.done, [id]: state.done[id] ?? Date.now() } : state.done
    save({ ...state, best, done })
  },
  reset: () => save({ done: {}, best: {} }),
}

export function useProgress(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
    () => state,
  )
}
