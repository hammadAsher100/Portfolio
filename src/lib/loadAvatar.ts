import { preloadModel } from './preloadModel'
import { fitScan } from './garment'
import { Box3, Mesh, SkinnedMesh, Texture, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { avatar } from '../config/avatar'

export async function loadAvatar(url: string) {
  const { scene, animations } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(await preloadModel(url), url.slice(0, url.lastIndexOf('/') + 1))
  const bounds = new Box3().setFromObject(scene)
  const size = bounds.getSize(new Vector3())
  const rotation = scene.rotation
  // Exporters sometimes leave Z up. For an upright symmetric mesh glTF's +Z is the best facing hint.
  if (size.z > size.y * 1.5 && size.z > size.x) rotation.x -= Math.PI / 2
  const left = scene.getObjectByName('LeftArm') ?? scene.getObjectByName('mixamorigLeftArm')
  const right = scene.getObjectByName('RightArm') ?? scene.getObjectByName('mixamorigRightArm')
  if (left && right) {
    const across = left.getWorldPosition(new Vector3()).sub(right.getWorldPosition(new Vector3()))
    scene.rotateOnWorldAxis(new Vector3(0, 1, 0), Math.atan2(across.z, across.x))
  }
  scene.rotateX(avatar.rotation[0])
  scene.rotateY(avatar.rotation[1])
  scene.rotateZ(avatar.rotation[2])
  bounds.setFromObject(scene)
  const scale = (avatar.height * avatar.scale) / bounds.getSize(new Vector3()).y
  if (!Number.isFinite(scale)) throw Error('Empty scene')
  scene.scale.multiplyScalar(scale)
  scene.position.sub(bounds.setFromObject(scene).getCenter(new Vector3()))
  let triangles = 0,
    bones = 0
  const textures = new Set<Texture>()
  scene.traverse((node) => {
    if (node.type === 'Bone') bones++
    if (node instanceof SkinnedMesh) node.frustumCulled = false
    if (!(node instanceof Mesh)) return
    triangles += (node.geometry.index?.count ?? node.geometry.attributes.position.count) / 3
    const materials = Array.isArray(node.material) ? node.material : [node.material]
    for (const m of materials)
      for (const property of Object.values(m))
        if (property instanceof Texture) {
          property.anisotropy = 4
          textures.add(property)
        }
  })
  if (!animations.length && bones === 41) fitScan(scene)
  console.info('Avatar GLB', {
    url,
    triangles,
    bones,
    textures: [...textures].map((t) => [t.name, t.image?.width, t.image?.height]),
    clips: animations.map((a) => a.name),
    originalBounds: size.toArray(),
    scale: scene.scale.y,
    rotation: rotation.toArray(),
  })
  return {
    scene,
    animations,
    bones,
    dispose() {
      scene.traverse((node) => {
        if (node instanceof Mesh) {
          if (node instanceof SkinnedMesh) node.skeleton.dispose()
          node.geometry.dispose()
          if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose())
          else node.material.dispose()
        }
      })
      textures.forEach((t) => {
        t.image?.close?.()
        t.dispose()
      })
    },
  }
}
export type Model = Awaited<ReturnType<typeof loadAvatar>>
