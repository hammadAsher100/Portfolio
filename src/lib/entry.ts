import { motion } from '../config'
import { clamp, smooth } from './journey'

// The water plane stays fixed in world space. The eye reaches it after the boots.
export const surfaceY = -4.06
export const approach = (fall: number) => clamp(fall / motion.impact)
export const phase = (fall: number) => (fall - motion.impact) / (1 - motion.impact)
export const follow = (t: number) => 3.17 * smooth((t - 0.14) / 0.79)
export function altitude(fall: number, boot: number) {
  const t = phase(fall)
  if (t < 0) return 3.7 - (4.76 - boot) * Math.pow(approach(fall), 1.6)
  // Exponential drag at entry gives way to slow terminal descent.
  return -1.06 + boot - 1.96 * (1 - Math.exp(-4 * t)) - 0.5 * t + follow(t)
}
