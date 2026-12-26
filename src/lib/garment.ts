import {
  Bone,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  Quaternion,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
  Vector3,
} from 'three'
import { avatar } from '../config/avatar'

// The two sides share geometry. Blend across the elbow and knee instead of joining rigid tubes.
function bend(part: Mesh, parent: Group, a: Bone, b: Bone, hinge: number) {
  const geo = part.geometry
  if (!geo.hasAttribute('skinIndex')) {
    const position = geo.getAttribute('position')
    const ids = [],
      weights = []
    for (let i = 0; i < position.count; i++) {
      const w = MathUtils.smoothstep(position.getY(i), hinge - 0.052, hinge + 0.052)
      ids.push(0, 1, 0, 0)
      weights.push(w, 1 - w, 0, 0)
    }
    geo.setAttribute('skinIndex', new Uint16BufferAttribute(ids, 4))
    geo.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4))
  }
  const mesh = new SkinnedMesh(geo, part.material)
  mesh.name = part.name
  mesh.frustumCulled = false
  parent.add(mesh)
  parent.updateWorldMatrix(true, true)
  mesh.bind(new Skeleton([a, b]))
}

export function fitScan(scene: Group) {
  if (!(scene.getObjectByName('Hammad_Fitted') instanceof SkinnedMesh)) return
  scene.position.set(0, 0, 0)
  scene.scale.setScalar(1)
  scene.updateMatrixWorld(true)
  const parts = new Map<string, Mesh>()
  scene.traverse((o) => {
    if (o instanceof Mesh && !(o instanceof SkinnedMesh)) parts.set(o.name, o)
  })
  for (const part of parts.values()) part.removeFromParent()
  const copy = (name: string) => parts.get(name)!.clone()
  for (const [prefix, side] of [
    ['L_', 1],
    ['R_', -1],
  ] as const) {
    const bone = (name: string) => scene.getObjectByName(prefix + name) as Bone
    function socket(name: string, x: number, y: number, z: number) {
      const joint = bone(name)
      joint.position.copy(joint.parent!.worldToLocal(new Vector3(x, y, z)))
      const pivot = new Group()
      pivot.quaternion.copy(joint.getWorldQuaternion(new Quaternion())).invert()
      pivot.scale.x = side
      joint.add(pivot)
      return pivot
    }
    const x = 0.129 * side - 0.006
    const shoulder = socket('Upperarm', x, 0.683, -0.004)
    const elbow = socket('Forearm', x, 0.474, -0.004)
    const hand = socket('Hand', x, 0.284, -0.004)
    bend(parts.get('Sleeve')!, shoulder, bone('Upperarm'), bone('Forearm'), -0.209)
    const cuff = copy('Cuff')
    cuff.position.y = 0.209
    elbow.add(cuff)
    hand.add(copy('Palm'), copy('Thumb'))
    for (let i = 0; i < 4; i++) {
      const digit = copy('Digit' + i)
      digit.name = prefix + digit.name
      digit.position.set((i - 1.5) * 0.0135, -0.047 + 0.002 * Math.abs(i - 1), 0.001)
      digit.rotation.z = (i - 1.5) * 0.153
      hand.add(digit)
    }
    const leg = side === 1 ? 0.036 : -0.11
    const knee = socket('Calf', leg, 0.044, 0)
    const shoe = socket('Foot', leg, -0.192, 0)
    bend(parts.get('Denim')!, knee, bone('Thigh'), bone('Calf'), 0)
    shoe.add(copy('Trainer'), copy('Midsole'), copy('Rubber'))
    for (let i = 0; i < 5; i++) shoe.add(copy('Lace' + i))
  }
  scene.scale.setScalar((avatar.scale * avatar.height) / 1.28)
  scene.position.y = -0.36 * scene.scale.y
  scene.updateMatrixWorld(true)
}
