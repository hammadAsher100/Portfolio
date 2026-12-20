import { choreography } from './poses'
export const motion = {
  ease: 'cubic-bezier(.22,1,.36,1)',
  wipe: 800,
  impact: choreography.approachEnd,
  dissolve: 0.89,
  lerp: 0.105,
}
export const assets = { model: __MODEL__, sound: __SOUND__ }
