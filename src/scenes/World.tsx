import { Impact } from './Impact'
import canyonSrc from '../canyon.webp'
import cavernSrc from '../cavern.webp'
import { City } from './City'
import { follow, phase } from '../lib/entry'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, useFBO } from '@react-three/drei'
import { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import {
  DefaultLoadingManager as manager,
  Scene,
  Vector2,
  UnsignedByteType,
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
type Resources = { sky: Texture; canyon: Texture; cavern: Texture; model: Model | null }

function createSpray() {
  const mesh = new InstancedBufferGeometry()
  const plane = new PlaneGeometry()
  mesh.index = plane.index
  mesh.attributes = plane.attributes
  let seed = 9449
  const seeds = new Float32Array(6800 * 3)
  for (let i = 0; i < seeds.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    seeds[i] = seed / 4294967296
  }
  mesh.setAttribute('seed', new InstancedBufferAttribute(seeds, 3))
  return mesh
}

function Environment({
  sky,
  canyon,
  cavern,
  diver,
  quality,
  ready,
}: Omit<Resources, 'model'> & { diver: Texture; quality: number; ready: () => void }) {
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
      canyon: { value: canyon },
      cavern: { value: cavern },
      diver: { value: diver },
      track: { value: 0 },
      portal: { value: 0 },
      route: { value: 0 },
      velocity: { value: 0 },
      cursor: { value: new Vector2() },
    }),
    [sky, canyon, cavern, diver],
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
    uniforms.portal.value = journey.portal
    uniforms.route.value = journey.route
    uniforms.velocity.value = journey.velocity
    const cursor = uniforms.cursor.value
    cursor.x += (journey.pointerX - cursor.x) * 0.075
    cursor.y += (journey.pointerY - cursor.y) * 0.075
    uniforms.track.value = follow(phase(journey.fall))
    spray.instanceCount = Math.floor(
      quality * (journey.fall >= motion.impact && phase(journey.fall) < 0.68 ? 6800 : 2300),
    )
    if (first.current) {
      first.current = false
      requestAnimationFrame(ready)
    }
  })
  return (
    <>
      <mesh renderOrder={-10} frustumCulled={false}>
        <planeGeometry />
        <shaderMaterial depthWrite={false} ref={sea} vertexShader={fullscreen} fragmentShader={ocean} />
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
  const [actors] = useState(() => new Scene())
  const target = useFBO({ type: UnsignedByteType, samples: quality === 1 ? 2 : 0 })
  // Render just the body with alpha so reflected and submerged pixels use the exact pose.
  useFrame(({ gl, camera }) => {
    if (journey.fall <= 0 || journey.depth >= 1) return
    const previous = gl.getRenderTarget(),
      alpha = gl.getClearAlpha()
    gl.setRenderTarget(target)
    gl.setClearAlpha(0)
    gl.clear()
    gl.render(actors, camera)
    gl.setClearAlpha(alpha)
    gl.setRenderTarget(previous)
  }, -1)
  const [resources, setResources] = useState<Resources>()
  useEffect(() => {
    let cancelled = false
    let loaded: Resources | undefined
    const release = () => {
      loaded?.sky.dispose()
      loaded?.canyon.dispose()
      loaded?.cavern.dispose()
      loaded?.model?.dispose()
    }
    gl.domElement.addEventListener('webglcontextlost', fail)
    manager.itemStart('fonts')
    const fonts = document.fonts.ready.finally(() => manager.itemEnd('fonts'))
    const model = assets.model
      ? loadAvatar(assets.model).catch((error) => {
          console.warn('GLB unavailable, using procedural avatar', error)
          return null
        })
      : null
    const poster = new TextureLoader().loadAsync(skySrc)
    Promise.all([
      poster,
      model,
      new TextureLoader().loadAsync(canyonSrc),
      new TextureLoader().loadAsync(cavernSrc),
      fonts,
    ])
      .then(([sky, model, canyon, cavern]) => {
        sky.colorSpace = canyon.colorSpace = cavern.colorSpace = SRGBColorSpace
        loaded = { sky, model, canyon, cavern }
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
      <Environment
        sky={resources.sky}
        canyon={resources.canyon}
        cavern={resources.cavern}
        diver={target.texture}
        quality={quality}
        ready={ready}
      />
      <City />
      <Impact low={quality < 1} />
      {createPortal(
        <>
          <hemisphereLight intensity={1.9} color="#cee7ff" groundColor="#0f355f" />
          <directionalLight position={[-2, 3, 5]} intensity={2.75} />
          <directionalLight position={[0, 3, -2]} color="#76efff" intensity={13} />
          <Avatar model={resources.model} />
        </>,
        actors,
      )}
    </>
  )
}
export default function World({ ready, fail }: Props) {
  const [drawn, setDrawn] = useState(false)
  useEffect(() => {
    if (drawn) window.dispatchEvent(new Event('ocean-ready'))
  }, [drawn])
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
