import { useSyncExternalStore } from 'react'

/** All learner state lives in one localStorage key, on this device only. */
const KEY = 'zto:v1'
export interface State {
  done: Record<string, number>
  last?: string
  theme?: 'light' | 'dark'
  sidebar: boolean
  sprint: Record<string, boolean>
  quiz: Record<string, number[]>
  pitch: Record<string, string>
}
const empty: State = { done: {}, sidebar: true, sprint: {}, quiz: {}, pitch: {} }

const read = (): State => {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return empty
  }
}
let state = read()
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
addEventListener('storage', (e) => {
  if (e.key === KEY) { state = read(); emit() }
})

export function set(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: keep state in memory */ }
  emit()
}
export const useStore = () =>
  useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => state)

export const resetProgress = () => set({ done: {}, last: undefined, sprint: {}, quiz: {} })

export function toggleTheme() {
  const dark = document.documentElement.classList.toggle('dark')
  set({ theme: dark ? 'dark' : 'light' })
}
