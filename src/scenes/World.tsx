import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import {
  DefaultLoadingManager as manager,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  SRGBColorSpace,
  TextureLoader,
  type Texture,
  type ShaderMaterial,
} from 'three'
import skySrc from '../ocean.webp'
import { assets, motion } from '../config'
import { journey } from '../lib/journey'
import { loadAvatar, type Model } from '../lib/loadAvatar'

import { Avatar } from './Avatar'
import fullscreen from '../shaders/fullscreen.glsl?raw'
import ocean from '../shaders/ocean.glsl?raw'
import sprayVertex from '../shaders/spray.vert.glsl?raw'
import sprayFragment from '../shaders/spray.frag.glsl?raw'

type Props = { ready: () => void; fail: () => void }
type Resources = { sky: Texture; model: Model | null }

function createSpray() {
  const mesh = new InstancedBufferGeometry()
  const plane = new PlaneGeometry()
  mesh.index = plane.index
  mesh.attributes = plane.attributes
  const seeds = new Float32Array(2200 * 3)
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
  mesh.setAttribute('seed', new InstancedBufferAttribute(seeds, 3))
  return mesh
}

function Environment({ sky, quality, ready }: { sky: Texture; quality: number; ready: () => void }) {
  const spray = useMemo(createSpray, [])
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      fall: { value: 0 },
      impact: { value: motion.impact },
      depth: { value: 0 },
      rise: { value: 0 },
      aspect: { value: 1 },
      sky: { value: sky },
    }),
    [sky],
  )
  const sea = useRef<ShaderMaterial>(null!),
    particles = useRef<ShaderMaterial>(null!)
  useEffect(() => () => spray.dispose(), [spray])
  const first = useRef(true)
  useFrame(({ clock, size }) => {
    sea.current.uniforms = particles.current.uniforms = uniforms
    uniforms.time.value = clock.elapsedTime
    uniforms.aspect.value = size.width / size.height
    uniforms.fall.value = journey.fall
    uniforms.depth.value = journey.depth
    uniforms.rise.value = journey.rise
    spray.instanceCount = Math.floor(quality * 2200)
    if (first.current) {
      first.current = false
      requestAnimationFrame(ready)
    }
  })
  return (
    <>
      <mesh renderOrder={-10} frustumCulled={false}>
        <planeGeometry />
        <shaderMaterial
          depthWrite={false}

          ref={sea}
          vertexShader={fullscreen}
          fragmentShader={ocean}
        />
      </mesh>
      <mesh geometry={spray} renderOrder={10} frustumCulled={false}>
        <shaderMaterial
          transparent
          depthWrite={false}
          depthTest={false}
          ref={particles}
          vertexShader={sprayVertex}
          fragmentShader={sprayFragment}
        />
      </mesh>
    </>
  )
}

function Stage({ ready, fail, quality }: Pick<Props, 'ready' | 'fail'> & { quality: number }) {
  const gl = useThree((s) => s.gl)
  const [resources, setResources] = useState<Resources>()
  useEffect(() => {
    let cancelled = false
    let loaded: Resources | undefined
    const release = () => {
      loaded?.sky.dispose()
      loaded?.model?.dispose()
    }
    gl.domElement.addEventListener('webglcontextlost', fail)
    manager.itemStart('fonts')
    const fonts = document.fonts.ready.finally(() => manager.itemEnd('fonts'))
    const model = assets.model
      ? loadAvatar(assets.model, gl).catch((error) => {
          console.warn('GLB unavailable, using procedural avatar', error)
          return null
        })
      : null
    const poster = new TextureLoader().loadAsync(skySrc)
    Promise.all([poster, model, fonts])
      .then(([sky, model]) => {
        sky.colorSpace = SRGBColorSpace
        loaded = { sky, model }
        if (cancelled) release()
        else setResources(loaded)
      })
      .catch(fail)
    return () => {
      cancelled = true
      release()
      gl.domElement.removeEventListener('webglcontextlost', fail)
    }
  }, [fail, gl])
  if (!resources) return null
  return (
    <>
      <Environment sky={resources.sky} quality={quality} ready={ready} />
      <hemisphereLight intensity={1.4} color="#a2deff" groundColor="#0f355f" />
      <directionalLight position={[2, 5, 4]} intensity={2} />
      <directionalLight position={[0, 3, -2]} color="#76efff" intensity={6} />
      <Avatar model={resources.model} />
    </>
  )
}
export default function World({ ready, fail }: Props) {
  const [drawn, setDrawn] = useState(false)
  const firstFrame = useCallback(() => {
    setDrawn(true)
    ready()
  }, [ready])
  const [low, setLow] = useState(innerWidth < 850)
  return (
    <div className={drawn ? 'stage live' : 'stage idle'} aria-hidden>
      <Canvas
        camera={{ fov: 44, position: [0, 0, 6] }}
        dpr={low ? 0.85 : Math.min(1.5, devicePixelRatio)}
        gl={{ alpha: false, antialias: false, powerPreference: 'high-performance' }}
        flat
      >
        <PerformanceMonitor
          onDecline={() => setLow(true)}
          onIncline={() => setLow(innerWidth < 850)}
          flipflops={2}
          onFallback={() => setLow(true)}
        />
        {!low && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur intensity={0.25} luminanceThreshold={0.76} />
          </EffectComposer>
        )}
        <Stage ready={firstFrame} fail={fail} quality={low ? 0.38 : 1} />
      </Canvas>
    </div>
  )
}
