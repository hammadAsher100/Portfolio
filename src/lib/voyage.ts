import { useSyncExternalStore } from 'react'
import { projects } from '../data/projects'
import { profile } from '../data/profile'

export const chapterLinks = [
  ...profile.nav.slice(0, 3),
  { label: 'Experience', href: '#experience' },
  ...profile.nav.slice(3, 7),
  { label: 'Tech Stack', href: '#tech-stack' },
  profile.nav[7],
]
export const route = [
  '#hero',
  '#achievements',
  '#about',
  '#projects',
  '#education',
  '#experience',
  '#certificates',
  '#skills',
  '#tech-stack',
  '#contact',
]
const key = 'dive-log-v1'
const empty = { stops: [] as string[], demos: [] as string[], tools: [] as string[] }
type Group = keyof typeof empty
let log = empty
try {
  const saved = JSON.parse(localStorage.getItem(key) || 'null')
  if (saved) {
    const restore = (group: Group, allowed: readonly string[]) =>
      Array.isArray(saved[group])
        ? Array.from(new Set<string>(saved[group].filter((id: string) => allowed.includes(id))))
        : []
    log = {
      stops: restore('stops', route),
      demos: restore(
        'demos',
        projects.map((p) => p.id),
      ),
      tools: restore('tools', profile.stack),
    }
  }
} catch {
  /* Storage may be disabled. */
}

function lights() {
  return projects.reduce(
    (mask, project, i) => (log.demos.includes(project.id) ? mask | (1 << i) : mask),
    0,
  )
}
export const view = { engineering: false, lights: lights() }
const listeners = new Set<() => void>()
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const notify = () => listeners.forEach((fn) => fn())
export const useLog = () => useSyncExternalStore(subscribe, () => log)
export const useEngineering = () => useSyncExternalStore(subscribe, () => view.engineering)
export function switchView() {
  view.engineering = !view.engineering
  notify()
}
function save(next: typeof log) {
  log = next
  view.lights = lights()
  try {
    if (log === empty) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(log))
  } catch {
    /* Keep exploring in memory. */
  }
  notify()
}
export function record(group: Group, id: string) {
  if (group === 'stops' && !route.includes(id)) return
  if (!log[group].includes(id)) save({ ...log, [group]: [...log[group], id] })
}
export const resetLog = () => save(empty)
