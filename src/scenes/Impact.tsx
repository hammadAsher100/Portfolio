import { useEffect, useRef, useState } from 'react'
import { DoubleSide, Mesh, ShaderMaterial, type Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { useFrame } from '@react-three/fiber'
import { phase, surfaceY } from '../lib/entry'
import { journey } from '../lib/journey'
import vertexShader from '../shaders/crown.vert.glsl?raw'
import fragmentShader from '../shaders/crown.frag.glsl?raw'
import sheetUrl from './impact.glb?url'

export function Impact({ sky }: { sky: Texture }) {
  const [sheet, setSheet] = useState<Mesh>()
  const primed = useRef(false)
  const material = useRef<ShaderMaterial>(null!)
  // Spray and foam can play independently if this optional mesh fails to load.
  useEffect(() => {
    let cancelled = false
    let mesh: Mesh | undefined
    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
      sheetUrl,
      ({ scene }) => {
        mesh = scene.getObjectByName('EntrySheet') as Mesh
        if (!mesh) return
        if (!Array.isArray(mesh.material)) mesh.material.dispose()
        if (cancelled) mesh.geometry.dispose()
        else setSheet(mesh)
      },
      undefined,
      () => console.warn('Entry sheet could not load'),
    )
    return () => {
      cancelled = true
      mesh?.geometry.dispose()
    }
  }, [])
  useFrame(() => {
    if (!sheet || !material.current) return
    const t = phase(journey.fall)
    // A transparent first pass primes the morph texture before the impact frame.
    const playing = t > 0 && t < 0.46
    sheet.visible = playing || !primed.current
    if (!sheet.visible) return
    primed.current = true
    const u = playing ? t / 0.46 : 0
    // The middle shape is the control point of a quadratic trajectory, not a crossfade.
    const weights = sheet.morphTargetInfluences!
    weights[0] = 2 * u * (1 - u)
    weights[1] = u * u
    material.current.uniforms.age.value = playing ? t : 0
  })
  if (!sheet) return null
  return (
    <primitive
      object={sheet}
      frustumCulled={false}
      position-y={surfaceY}
      scale={[0.58, 0.72, 0.58]}
      renderOrder={4}
    >
      <shaderMaterial
        ref={material}
        uniforms={{ age: { value: 0 }, sky: { value: sky } }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={DoubleSide}
        transparent
        depthWrite={false}
        forceSinglePass
      />
    </primitive>
  )
}
