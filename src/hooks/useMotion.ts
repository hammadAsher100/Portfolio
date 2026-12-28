import { useSyncExternalStore } from 'react'

const reduced = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
const key = 'pause-motion'
let paused = false
try {
  paused = localStorage.getItem(key) === 'true'
} catch {
  /* Private browsing may restrict storage. */
}

function update() {
  document.documentElement.classList.toggle('paused', paused || reduced.matches)
  window.dispatchEvent(new Event('motion-preference'))
}
update()
reduced.addEventListener('change', update)
function subscribe(change: () => void) {
  window.addEventListener('motion-preference', change)
  return () => window.removeEventListener('motion-preference', change)
}
export function useMotion() {
  return useSyncExternalStore(subscribe, () => !reduced.matches && !paused)
}
export function toggleMotion() {
  // The static layout is shorter. Keep the same article under the reader's eyes.
  const focus = innerHeight * 0.45
  const anchor = Array.from(
    document.querySelectorAll<HTMLElement>('main section, main article,footer'),
  ).findLast((el) => {
    const rect = el.getBoundingClientRect()
    return rect.top <= focus && rect.bottom >= focus
  })
  const top = anchor?.getBoundingClientRect().top
  paused = !paused
  try {
    localStorage.setItem(key, String(paused))
  } catch {
    /* Apply it for this visit. */
  }
  update()
  requestAnimationFrame(() => {
    if (anchor && top !== undefined)
      scrollBy({ top: anchor.getBoundingClientRect().top - top, behavior: 'instant' })
    else if (paused) scrollTo({ top: 0, behavior: 'instant' })
  })
}
