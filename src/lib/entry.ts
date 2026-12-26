import { choreography } from '../config/poses.ts'
import { clamp, smooth } from './journey.ts'

// The water plane stays fixed in world space. The eye reaches it after the boots.
export const surfaceY = -4.06
export const approach = (fall: number) => clamp(fall / choreography.approachEnd)
export const phase = (fall: number) => (fall - choreography.approachEnd) / (1 - choreography.approachEnd)
export const follow = (t: number) => 3.17 * smooth((t - 0.14) / 0.79)
export function altitude(fall: number, boot: number) {
  const t = phase(fall)
  if (t < 0) {
    const q = approach(fall)
    const enter = (1 - clamp(q / choreography.enter)) ** 3
    return 0.03 + enter * 4.25 + (-1.09 + boot) * Math.pow(q, 4)
  }
  // Exponential drag at entry gives way to slow terminal descent.
  return -1.06 + boot - 1.96 * (1 - Math.exp(-4 * t)) - 0.5 * t + follow(t)
}
