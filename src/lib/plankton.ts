import { Vector4 } from 'three'
import { journey } from './journey'
import { phase } from './entry'

// Reuse a short history of positions. Negative strength also triggers a tap ring.
export function makeWake() {
  const samples = Array.from({ length: 10 }, () => new Vector4(0, 0, -10, 0))
  let head = 0,
    lastScroll = 0
  function mark(x: number, y: number, tap = false) {
    if (phase(journey.fall) < 0.46 || journey.rise > 0.9) return
    const now = performance.now() / 1000
    const prev = samples[(head + samples.length - 1) % samples.length]
    const age = now - prev.z
    if ((!tap && age < 0.03) || document.querySelector('dialog[open]')) return
    const speed = Math.hypot(((x - prev.x) * innerWidth) / innerHeight, y - prev.y) / Math.max(0.01, age)
    samples[head].set(x, y, now, tap ? -1 : 0.38 + 0.62 * Math.min(1, speed / 1.8))
    head = (head + 1) % samples.length
  }
  function pointer(e: PointerEvent) {
    if (
      !e.isPrimary ||
      (e.target instanceof Element &&
        e.target.closest('button,a,summary,dialog,input,textarea,select,label,nav'))
    )
      return
    if (e.type === 'pointerup' && e.button !== 0) return
    mark(e.clientX / innerWidth, 1 - e.clientY / innerHeight, e.type === 'pointerup')
  }
  function scroll() {
    if (innerWidth > 900 || Math.abs(scrollY - lastScroll) < 64) return
    lastScroll = scrollY
    mark(0.5 + 0.33 * Math.sin(scrollY * 0.002), 0.33 + 0.12 * Math.cos(scrollY * 0.003))
  }
  function listen() {
    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    window.addEventListener('pointermove', pointer, options)
    window.addEventListener('pointerup', pointer, options)
    window.addEventListener('scroll', scroll, options)
    return () => controller.abort()
  }
  return { samples, listen }
}
