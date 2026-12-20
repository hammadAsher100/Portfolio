import { Euler, Group, MathUtils, Quaternion } from 'three'
import { choreography as c, poses, type Pose } from '../config/poses.ts'
import { clamp } from './journey.ts'

const radians = MathUtils.DEG2RAD
function blend(x: number, [from, to]: readonly [number, number]) {
  return c.easing(clamp((x - from) / (to - from)))
}

export function poseRig(body: Group) {
  const euler = new Euler()
  const delta = new Quaternion()
  const channels = (Object.keys(poses.neutral) as (keyof Pose)[]).flatMap((key) => {
    const paired = ['Upperarm', 'Forearm', 'Hand', 'Thigh', 'Calf', 'Foot'].includes(key)
    return (paired ? ['L_', 'R_'] : ['']).map((prefix) => {
      const joint = key === 'body' ? body : body.getObjectByName(prefix + key)!
      const side = prefix === 'R_' ? -1 : 1
      const parent = joint.parent!.getWorldQuaternion(new Quaternion())
      const before = parent.clone().invert(),
        after = parent.clone().multiply(joint.quaternion)
      function rotation(p: Pose) {
        const [x, y, z] = p[key]
        return new Quaternion().setFromEuler(
          euler.set(x * radians, y * side * radians, z * side * radians, 'XYZ'),
        )
      }
      return {
        joint,
        key,
        side,
        before,
        after,
        neutral: rotation(poses.neutral),
        reach: rotation(poses.reach),
        brace: rotation(poses.brace),
        drift: rotation(poses.drift),
        sink: rotation(poses.sink),
      }
    })
  })
  return (q: number, t: number, d: number, time: number) => {
    const reach = blend(q, c.reach),
      brace = blend(q, c.brace),
      drift = blend(t, c.drift),
      sink = blend(d, c.sink)
    const floating = reach * (1 - brace) + drift
    const wave = Math.sin(time * 0.91 + q * 3 + d * 5)
    const effort =
      blend(d, c.struggleIn) * (1 - blend(d, c.struggleOut)) * Math.sin(d * 37 + time * 1.72)
    for (const item of channels) {
      const { key, joint, side } = item
      let x = 0,
        y = 0,
        z = 0
      if (key === 'body') {
        x = wave * c.pitch
        z = c.roll * Math.sin(time * 0.72 + q * 4)
        y = drift * (Math.sin(d * 7) * 42 + effort * 12)
      } else if (key === 'Spine02') x = Math.sin(time * 1.54) * c.breath
      else if (key === 'Upperarm') {
        x = side * (c.asymmetry + effort * c.struggle) + wave * 2
        z = side * (Math.sin(time * 0.92) * 2 + effort * 15)
      } else if (key === 'Forearm') x = effort * side * 12
      else if (key === 'Hand') {
        x = c.wrist * Math.sin(time * 1.47 + side)
        y = side * c.wrist * Math.sin(time * 1.12)
      } else if (key === 'Thigh') x = side * (5 + 3 * wave + effort * 19)
      else if (key === 'Calf') x = side * (6 + wave * 4 - effort * 11)
      const amount = floating * radians
      delta.setFromEuler(euler.set(x * amount, y * amount, z * amount))
      joint.quaternion
        .copy(item.neutral)
        .slerp(item.reach, reach)
        .slerp(item.brace, brace)
        .slerp(item.drift, drift)
        .slerp(item.sink, sink)
        .multiply(delta)
        .premultiply(item.before)
        .multiply(item.after)
    }
  }
}
