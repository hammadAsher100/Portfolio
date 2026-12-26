import { choreography } from './poses'
export const compact = matchMedia('(max-width: 900px)').matches
export const motion = {
  ease: 'cubic-bezier(.22,1,.36,1)',
  wipe: compact ? 290 : 520,
  impact: choreography.approachEnd,

  lerp: 0.105,
}
export const assets = {
  model: __HD__ && !compact ? __HD__ : __MODEL__,
  sound: __SOUND__,
}
