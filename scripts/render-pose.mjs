import { Scene, Group, PerspectiveCamera, WebGLRenderer, HemisphereLight, DirectionalLight } from 'three'
import { loadAvatar } from '../src/lib/loadAvatar.ts'
import { avatar } from '../src/config/avatar.ts'
import { poseRig } from '../src/lib/poseRig.ts'
import { dissolveMaterial } from '../src/lib/dissolve.ts'

export async function renderPose() {
  const stage = new Scene()
  const body = new Group()
  const model = await loadAvatar('/' + avatar.path)
  body.add(model.scene)
  stage.add(body)
  poseRig(body)(0, -1, 0, 0)
  dissolveMaterial(body, false)(0)
  const camera = new PerspectiveCamera(22, 1, 0.1, 20)
  camera.position.z = 6
  const key = new DirectionalLight(0xffffff, 2.75)
  key.position.set(-2, 3, 5)
  const rim = new DirectionalLight(0x9aeaff, 16)
  rim.position.set(3, 4, -4)
  stage.add(new HemisphereLight(0xbad8ff, 0x0f355f, 1.42), key, rim)
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(768, 768)
  renderer.render(stage, camera)
  const output = renderer.domElement.toDataURL('image/webp', 0.94)
  model.dispose()
  renderer.dispose()
  return output
}
