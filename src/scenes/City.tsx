import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D, ShaderMaterial, Vector2 } from 'three'
import { view } from '../lib/voyage'
import { journey, smooth } from '../lib/journey'
import vertexShader from '../shaders/spires.vert.glsl?raw'
import fragmentShader from '../shaders/spires.frag.glsl?raw'

export function City() {
  const towers = useRef<InstancedMesh>(null!)
  const glass = useRef<ShaderMaterial>(null!)
  useLayoutEffect(() => {
    const transform = new Object3D()
    // Leave an open channel for the camera. Group each cluster around its own chapter.
    for (let i = 0; i < towers.current.count; i++) {
      const row = Math.floor(i / 16)
      const side = i % 2 ? 1 : -1
      const suspended = i % 7 === 0
      const h = suspended ? 1.8 + Math.sin(i) : 5 + 2.1 * Math.cos(i * 13)
      const width = 0.22 + 0.18 * (1 + Math.sin(i * 84))
      transform.scale.set(width, h, width)
      transform.position.set(
        side * (2.8 + 2.1 * (1 + Math.cos(i * 7))),
        -19.17 + (suspended ? 1.25 : -2.1 - h * 0.3) + Math.sin(i * 11) * 1.38,
        -3 - row * 7 + (i % 8) * 0.83,
      )
      transform.rotation.set(0.03 * Math.sin(i), i, suspended ? 0.13 : 0)
      transform.updateMatrix()
      towers.current.setMatrixAt(i, transform.matrix)
    }
    towers.current.instanceMatrix.needsUpdate = true
  }, [])
  useFrame(({ clock }) => {
    towers.current.visible = journey.portal > 0.65 && journey.rise < 1
    if (!towers.current.visible) return
    const u = glass.current.uniforms
    u.engineering.value = view.engineering
    u.lights.value = view.lights
    u.time.value = clock.elapsedTime
    u.visibility.value =
      smooth((journey.portal - 0.65) / 0.35) * (1 - smooth((journey.rise - 0.89) / 0.105))
    u.cursor.value.set(journey.pointerX, journey.pointerY)
  })
  return (
    <instancedMesh renderOrder={1} ref={towers} args={[undefined, undefined, 144]} frustumCulled={false}>
      <cylinderGeometry args={[0.72, 1, 1, 6, 1]} />
      <shaderMaterial
        ref={glass}
        transparent
        depthWrite
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={{
          engineering: { value: false },
          lights: { value: 0 },
          time: { value: 0 },
          visibility: { value: 0 },
          cursor: { value: new Vector2() },
        }}
      />
    </instancedMesh>
  )
}
