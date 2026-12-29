import {
  Mesh,
  PlaneGeometry,
  Scene,
  Camera,
  ShaderMaterial,
  Texture,
  WebGLRenderer,
  Vector2,
  SRGBColorSpace,
} from 'three'
import vertexShader from '../shaders/fullscreen.glsl?raw'
import fragmentShader from '../shaders/refraction.glsl?raw'

// One reusable hover surface keeps the gallery independent of the number of records.
export function refraction() {
  const renderer = new WebGLRenderer({ alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35))
  const canvas = renderer.domElement
  const scene = new Scene(),
    camera = new Camera()
  const texture = new Texture()
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  const uniforms = { photo: { value: texture }, pointer: { value: new Vector2() }, time: { value: 0 } }
  const panel = new Mesh(
    new PlaneGeometry(),
    new ShaderMaterial({ uniforms, vertexShader, fragmentShader }),
  )
  panel.frustumCulled = false
  scene.add(panel)
  let frame = 0,
    until = 0
  const render = (time: number) => {
    uniforms.time.value = time * 0.001
    renderer.render(scene, camera)
    frame = time < until ? requestAnimationFrame(render) : 0
  }
  function leave() {
    cancelAnimationFrame(frame)
    frame = 0
    canvas.parentElement?.style.removeProperty('transform')
    canvas.remove()
  }
  function move(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement
    if (canvas.parentElement !== el) return
    until = performance.now() + 680
    if (!frame) frame = requestAnimationFrame(render)
    const rect = el.getBoundingClientRect()
    uniforms.pointer.value.set(
      (e.clientX - rect.left) / rect.width,
      1 - (e.clientY - rect.top) / rect.height,
    )
    const pos = uniforms.pointer.value
    el.style.transform =
      'perspective(1050px) rotateX(' + (pos.y - 0.5) * -8 + 'deg) rotateY(' + (pos.x - 0.5) * 10 + 'deg)'
  }
  function enter(e: PointerEvent) {
    const el = e.currentTarget as HTMLElement
    const image = el.querySelector('img')!
    if (!image.naturalWidth || e.pointerType !== 'mouse') return
    leave()
    // A previously uploaded WebGL texture has immutable dimensions.
    if (texture.image !== image) texture.dispose()
    texture.image = image
    texture.needsUpdate = true
    renderer.setSize(image.clientWidth, image.clientHeight, false)
    el.append(canvas)
    move(e)
  }
  document.addEventListener('visibilitychange', leave)
  document.addEventListener('click', leave, true)
  const elements = document.querySelectorAll<HTMLElement>('.preview')
  elements.forEach((el) => {
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
  })
  return () => {
    document.removeEventListener('visibilitychange', leave)
    document.removeEventListener('click', leave, true)
    elements.forEach((el) => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    })
    leave()
    panel.geometry.dispose()
    panel.material.dispose()
    texture.dispose()
    renderer.dispose()
  }
}
