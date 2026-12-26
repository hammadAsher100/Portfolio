import { Euler, Group, MathUtils, Quaternion } from 'three'
import { choreography as c, looseArm, poses, type Pose } from '../config/poses.ts'
import { clamp } from './journey.ts'

const radians = MathUtils.DEG2RAD
function blend(x: number, [from, to]: readonly [number, number]) {
  return c.easing(clamp((x - from) / (to - from)))
}

// Closed-form critically damped response with the endpoint slope removed for reverse scrubbing.
const w = c.spring
const response = (t: number) => 1 - (1 + w * t) * Math.exp(-w * t) - 0.5 * w * w * Math.exp(-w) * t * t
const spring = (x: number) => response(clamp(x)) / response(1)
// The normalized spring peaks below twice the mean speed for the configured damping.
function bounded(a: Quaternion, b: Quaternion, seconds: number) {
  const arc = Math.max(1e-6, a.angleTo(b))
  return a.clone().slerp(b, Math.min(1, (seconds * c.turnLimit * radians) / (2 * arc)))
}
export function poseRig(body: Group) {
  const fingers = Array.from({ length: 8 }, (_, i) =>
    body.getObjectByName((i < 4 ? 'L_' : 'R_') + 'Digit' + (i % 4)),
  )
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
      const armIndex = side === -1 ? ['Upperarm', 'Forearm', 'Hand'].indexOf(key) : -1
      function rotation(name: keyof typeof poses) {
        const [x, y, z] = armIndex < 0 ? poses[name][key] : looseArm[name][armIndex]
        return new Quaternion().setFromEuler(
          euler.set(x * radians, y * side * radians, z * side * radians, 'XYZ'),
        )
      }
      const brace = rotation('brace')
      let drift = rotation('drift'),
        sink = rotation('sink')
      if (key === 'body') {
        drift = bounded(brace, drift, c.entrySeconds)
        sink = bounded(drift, sink, c.sinkSeconds)
      }
      return {
        joint,
        key,
        side,
        before,
        after,
        neutral: rotation('neutral'),
        reach: rotation('reach'),
        brace,
        drift,
        sink,
      }
    })
  })
  return (q: number, t: number, d: number, time: number) => {
    const reach = blend(q, c.reach),
      brace = blend(q, c.brace),
      drift = spring((t - c.drift[0]) / (c.drift[1] - c.drift[0])),
      sink = spring((d - c.sink[0]) / (c.sink[1] - c.sink[0]))
    const floating = 1 - brace + drift
    const wave = Math.sin(time * 0.59 + q * 2 + d * 2)
    for (let i = 0; i < fingers.length; i++) {
      const digit = fingers[i]
      if (!digit) continue
      const curl = i < 4 ? 1 - reach + 0.75 * brace * (1 - drift) : 1.5
      digit.rotation.x = -radians * c.finger * (curl + 0.18 * Math.sin(time * 0.83 + i * 0.7))
    }
    for (const item of channels) {
      const { key, joint, side } = item
      let x = 0,
        y = 0,
        z = 0
      if (key === 'body') {
        x = wave * c.pitch
        z = c.roll * Math.sin(time * 0.72 + q * 4)
        y = 3 * Math.sin(time * 0.31) + 9 * Math.sin(q * Math.PI) * (1 - drift)
      } else if (key === 'Head') {
        y = 3 * Math.sin(time * 0.39 + q * 2)
        x = -wave * 1.4
      } else if (key === 'Spine02') x = Math.sin(time * 1.54) * c.breath
      else if (key === 'Upperarm') {
        x = side * wave * 1.8
        z = side * Math.sin(time * 0.47) * 1.6
      } else if (key === 'Forearm') {
        x = 3.5 * Math.sin(time * 0.52 + side * 0.9)
        z = side * wave * 1.7
      } else if (key === 'Hand') {
        x = c.wrist * Math.sin(time * 0.94 + side + d) * (1 - 0.58 * drift)
        y = side * c.wrist * Math.sin(time * 1.12)
      } else if (key === 'Thigh') x = side * (c.legOffset + wave * 1.6)
      else if (key === 'Calf') x = side * (-9 + 3 * Math.sin(time * 0.59 + q * 2 + d * 2 - 0.55))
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
