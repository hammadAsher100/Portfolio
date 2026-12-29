import { choreography } from '../config/poses.ts'
import { clamp } from './journey.ts'

// The water plane stays fixed in world space. The eye reaches it after the boots.
export const fieldOfView = 44
export const cameraDistance = 6
export const viewHeight = 2 * cameraDistance * Math.tan((fieldOfView * Math.PI) / 360)
export const surfaceY = -4.06
export const approach = (fall: number) => clamp(fall / choreography.approachEnd)
export const phase = (fall: number) => (fall - choreography.approachEnd) / (1 - choreography.approachEnd)
// Carry the approach speed through contact. Drag arrests that motion, then the
// camera catches up and eases to rest. No integration state when seeking backwards.
export function follow(t: number) {
  const x = clamp(t)
  const remaining = 1 - x
  const speed = (3 * (1 - choreography.approachEnd)) / choreography.approachEnd
  const carry = speed * x * remaining ** 2 * Math.exp(-15 * x)
  return carry + x * x * (3.17 * (3 - 2 * x) + 7.6 * remaining ** 2)
}
export function altitude(fall: number, boot: number) {
  const t = phase(fall)
  if (t < 0) {
    const q = approach(fall)
    const start = 0.31
    return start + (surfaceY + 3 + boot - start) * q * q
  }
  // Exponential drag at entry gives way to slow terminal descent.
  return surfaceY + 3 + boot - 2.1 * (1 - Math.exp(-3 * t)) - 0.72 * t + follow(t)
}
