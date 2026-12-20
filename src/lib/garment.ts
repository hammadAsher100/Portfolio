import {
  Bone,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SkinnedMesh,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three'
import { avatar } from '../config/avatar'
import { smooth } from './journey'

// The supplied scan is a continuous surface from sleeve into pocket, cropped at both knees.
// Keep the original texture and hip / spine / neck skinning. Give the free limbs their own surfaces.
export function fitScan(scene: Group) {
  const mesh = scene.getObjectByName('mesh_rep_0_ori_repair_quad_obj')
  if (!(mesh instanceof SkinnedMesh) || mesh.geometry.attributes.position.count !== 12567) return
  const { position, skinIndex, skinWeight } = mesh.geometry.attributes
  const bones: Bone[] = mesh.skeleton.bones
  const index = (name: string) => bones.findIndex((b) => b.name === name)
  const spine = index('Spine01')
  if (spine < 0 || !scene.getObjectByName('L_Upperarm')) return
  scene.position.set(0, 0, 0)
  scene.scale.setScalar(1)
  scene.updateMatrixWorld(true)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    let sleeve = 0
    for (let j = 0; j < 4; j++) {
      const name = bones[skinIndex.getComponent(i, j)].name
      if (/arm|Hand|Clavicle/.test(name)) {
        sleeve += skinWeight.getComponent(i, j)
        skinIndex.setComponent(i, j, y > 0.57 ? index('Spine02') : spine)
      } else if (/Calf|Foot|Toe/.test(name))
        skinIndex.setComponent(i, j, index(name.slice(0, 2) + 'Thigh'))
    }
    // Taper the flat cut into the knee so it stays inside the trouser leg when bent.
    if (y < 0.1) {
      const center = x > -0.042 ? 0.032 : -0.116
      const taper = smooth((0.1 - y) / 0.09)
      position.setX(i, center + (x - center) * (1 - 0.69 * taper))
      position.setZ(i, z * (1 - 0.7 * taper))
      position.setY(i, y + 0.03 * taper)
    }
    if (y < 0.782 && y > 0.24) {
      const center = (y - 0.72) * 0.106
      const side = x - center
      const blend = smooth((y - 0.24) / 0.08) * smooth((0.782 - y) / 0.08)
      const width = 0.117 + 0.013 * smooth((0.64 - y) / 0.27)
      const excess = Math.max(0, Math.abs(side) - width)
      position.setX(i, x - Math.sign(side) * blend * (excess * 0.89 + 0.011 * sleeve))
      position.setZ(i, z * (1 - 0.27 * sleeve * blend))
    }
  }
  position.needsUpdate = skinIndex.needsUpdate = true
  mesh.geometry.computeVertexNormals()
  const cloth = new MeshStandardMaterial({ color: '#131827', roughness: 0.92 })
  const cuff = new MeshStandardMaterial({ color: '#090f19' })
  const denim = new MeshStandardMaterial({ color: '#192640', roughness: 0.95 })
  const leather = new MeshStandardMaterial({ color: '#111825' })
  const sole = new MeshStandardMaterial({ color: '#b7cad3' })
  const flesh = new MeshStandardMaterial({ color: '#bf8b78', roughness: 0.79 })
  const sphere = new SphereGeometry(1, 16, 12)
  function ellipsoid(
    g: Group,
    mat: MeshStandardMaterial,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const piece = new Mesh(sphere, mat)
    piece.position.set(x, y, z)
    piece.scale.set(w, h, d)
    g.add(piece)
    return piece
  }
  function fabric(g: Group, mat: MeshStandardMaterial, profile: number[][]) {
    const geo = new LatheGeometry(
      profile.map(([y, r]) => new Vector2(r, y)),
      24,
    )
    const p = geo.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      p.setY(i, y + Math.sin(y * 43 + x * 27) * 0.005 + z * 0.052)
    }
    geo.computeVertexNormals()
    g.add(new Mesh(geo, mat))
  }
  function socket(name: string, origin?: Vector3) {
    const bone = scene.getObjectByName(name)!
    if (origin) bone.position.copy(bone.parent!.worldToLocal(origin))
    const g = new Group()
    g.quaternion.copy(bone.getWorldQuaternion(new Quaternion())).invert()
    bone.add(g)
    return g
  }
  for (const [prefix, side] of [
    ['L_', 1],
    ['R_', -1],
  ] as const) {
    const x = 0.129 * side - 0.006
    const upper = socket(prefix + 'Upperarm', new Vector3(x, 0.683, -0.004))
    fabric(upper, cloth, [
      [-0.244, 0],
      [-0.236, 0.035],
      [-0.207, 0.051],
      [-0.189, 0.057],
      [-0.176, 0.049],
      [-0.161, 0.055],
      [-0.15, 0.05],
      [-0.096, 0.056],
      [-0.047, 0.065],
      [0, 0.064],
      [0.035, 0.05],
      [0.048, 0.027],
      [0.052, 0],
    ])
    const lower = socket(prefix + 'Forearm', new Vector3(x, 0.474, -0.004))
    fabric(lower, cloth, [
      [-0.184, 0],
      [-0.179, 0.029],
      [-0.167, 0.046],
      [-0.149, 0.043],
      [-0.138, 0.049],
      [-0.122, 0.042],
      [-0.101, 0.049],
      [-0.043, 0.053],
      [-0.024, 0.048],
      [-0.01, 0.055],
      [0.014, 0.048],
      [0.03, 0.027],
      [0.034, 0],
    ])
    fabric(lower, cuff, [
      [-0.197, 0.019],
      [-0.196, 0.03],
      [-0.167, 0.032],
      [-0.16, 0.034],
    ])
    const hand = socket(prefix + 'Hand', new Vector3(x, 0.284, -0.004))
    ellipsoid(hand, flesh, 0, -0.022, 0, 0.028, 0.038, 0.015)
    for (let i = 0; i < 4; i++) {
      const length = [0.024, 0.028, 0.026, 0.021][i]
      const digit = ellipsoid(
        hand,
        flesh,
        (i - 1.5) * 0.014 * side,
        -0.043 - length * 0.74,
        0.001,
        0.0069,
        length,
        0.0066,
      )
      digit.rotation.z = (i - 1.5) * 0.112 * side
      digit.rotation.x = -0.17
    }
    ellipsoid(hand, flesh, -side * 0.029, -0.026, 0.009, 0.009, 0.025, 0.01).rotation.z = -side * 0.66
    const knee = scene.getObjectByName(prefix + 'Calf')!.getWorldPosition(new Vector3())
    knee.y = 0.044
    knee.z = 0
    knee.x = side === 1 ? 0.032 : -0.116
    const calf = socket(prefix + 'Calf', knee.clone())
    fabric(calf, denim, [
      [-0.252, 0.034],
      [-0.239, 0.037],
      [-0.229, 0.05],
      [-0.218, 0.044],
      [-0.207, 0.051],
      [-0.174, 0.045],
      [-0.101, 0.057],
      [-0.052, 0.062],
      [-0.031, 0.056],
      [-0.015, 0.063],
      [0.013, 0.061],
      [0.026, 0.055],
      [0.043, 0.044],
      [0.06, 0],
    ])
    const shoe = socket(prefix + 'Foot', knee.add(new Vector3(0, -0.236, 0)))
    ellipsoid(shoe, leather, 0, -0.016, 0.016, 0.044, 0.058, 0.055)
    ellipsoid(shoe, leather, 0, -0.048, 0.053, 0.046, 0.034, 0.091)
    ellipsoid(shoe, sole, 0, -0.067, 0.054, 0.048, 0.018, 0.099)
    ellipsoid(shoe, cuff, 0, -0.076, 0.053, 0.046, 0.012, 0.098)
    for (let i = 0; i < 4; i++)
      ellipsoid(shoe, denim, 0, -0.008 - i * 0.004, 0.055 + i * 0.009, 0.029, 0.003, 0.004)
  }
  scene.scale.setScalar((avatar.scale * avatar.height) / 1.28)
  scene.position.y = -0.36 * scene.scale.y
  scene.updateMatrixWorld(true)
}
