import { useRef } from 'react'
import { DoubleSide, Mesh, ShaderMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { phase, surfaceY } from '../lib/entry'
import { journey } from '../lib/journey'
import vertexShader from '../shaders/crown.vert.glsl?raw'
import fragmentShader from '../shaders/crown.frag.glsl?raw'

// Parameterizing the sheet by azimuth and height keeps it continuous at the seam.
export function Impact({ low }: { low: boolean }) {
  const sheet = useRef<Mesh>(null!)
  const material = useRef<ShaderMaterial>(null!)
  useFrame(() => {
    const t = phase(journey.fall)
    sheet.current.visible = t > 0 && t < 0.49
    material.current.uniforms.age.value = t
  })
  return (
    <mesh ref={sheet} frustumCulled={false} position-y={surfaceY} renderOrder={4}>
      <planeGeometry args={[1, 1, low ? 144 : 288, low ? 16 : 32]} />
      <shaderMaterial
        ref={material}
        uniforms={{ age: { value: 0 } }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={DoubleSide}
        transparent
        depthWrite={false}
        forceSinglePass
      />
    </mesh>
  )
}
