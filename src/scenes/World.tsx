import { Impact } from './Impact'
import canyonSrc from '../canyon.webp'
import cavernSrc from '../cavern.webp'
import { City } from './City'
import { fieldOfView, cameraDistance, viewHeight, phase, surfaceY } from '../lib/entry'
import { EffectComposer, Bloom, DepthOfField, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode, type DepthOfFieldEffect } from 'postprocessing'
import { Canvas, createPortal, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, useFBO } from '@react-three/drei'
import { useEffect, useLayoutEffect, useMemo, useState, useRef, useCallback } from 'react'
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
import { choreography } from '../config/poses'
import { assets, motion } from '../config'
import { view } from '../lib/voyage'
import { journey, smooth } from '../lib/journey'
import { makeWake } from '../lib/plankton'
import { loadAvatar, type Model } from '../lib/loadAvatar'

import { Avatar } from './Avatar'
import fullscreen from '../shaders/fullscreen.glsl?raw'
import ocean from '../shaders/ocean.glsl?raw'
import sprayVertex from '../shaders/spray.vert.glsl?raw'
import sprayFragment from '../shaders/spray.frag.glsl?raw'
import moonlight from '../shaders/moonlight.glsl?raw'

const waterShader = moonlight + '\n' + ocean
const sprayShader = moonlight + '\n' + sprayVertex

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
  const wake = useMemo(makeWake, [])
  useEffect(wake.listen, [wake])
  const uniforms = useMemo(
    () => ({
      time: { value: 0 },
      wakeTime: { value: 0 },
      sparks: { value: wake.samples },
      fall: { value: 0 },
      impact: { value: motion.impact },
      vanish: { value: new Vector2(...choreography.vanish) },
      depth: { value: 0 },
      rise: { value: 0 },
      aspect: { value: 1 },
      stacked: { value: false },
      sky: { value: sky },
      canyon: { value: canyon },
      cavern: { value: cavern },
      diver: { value: diver },
      track: { value: 0 },
      detail: { value: 0 },
      surfaceY: { value: surfaceY },
      viewHeight: { value: viewHeight },
      portal: { value: 0 },
      engineering: { value: false },
      route: { value: 0 },
      velocity: { value: 0 },
      actor: { value: new Vector2() },
      cursor: { value: new Vector2() },
    }),
    [sky, canyon, cavern, diver, wake],
  )
  const sea = useRef<ShaderMaterial>(null!),
    particles = useRef<ShaderMaterial>(null!)
  useEffect(() => () => spray.dispose(), [spray])
  const first = useRef(true)
  useFrame(({ clock, size, camera }) => {
    sea.current.uniforms = particles.current.uniforms = uniforms
    uniforms.time.value = clock.elapsedTime
    uniforms.wakeTime.value = performance.now() / 1000
    uniforms.detail.value = quality
    uniforms.aspect.value = size.width / size.height
    uniforms.stacked.value = size.width <= 650 && size.height > 500
    uniforms.actor.value.set(journey.actorX, journey.actorY)
    uniforms.fall.value = journey.fall
    uniforms.depth.value = journey.depth
    uniforms.rise.value = journey.rise
    uniforms.engineering.value = view.engineering
    uniforms.portal.value = journey.portal
    uniforms.route.value = journey.route
    uniforms.velocity.value = journey.velocity
    const cursor = uniforms.cursor.value
    cursor.x += (journey.pointerX - cursor.x) * 0.075
    cursor.y += (journey.pointerY - cursor.y) * 0.075
    // Sample the projected waterline after the camera update, including the entry recoil.
    uniforms.track.value = journey.fall < motion.impact ? 0 : -camera.position.y - 3
    const t = phase(journey.fall)
    const burst = t < 0 ? 0 : 1 - smooth((t - 0.36) / 0.32)
    spray.instanceCount = Math.floor(quality * (2300 + 4500 * burst))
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
          fragmentShader={waterShader}
        />
      </mesh>
      <mesh geometry={spray} renderOrder={10} frustumCulled={false}>
        <shaderMaterial
          transparent
          depthWrite={false}
          depthTest={false}
          ref={particles}
          vertexShader={sprayShader}
          fragmentShader={sprayFragment}
        />
      </mesh>
    </>
  )
}

function Stage({ ready, fail, quality }: Pick<Props, 'ready' | 'fail'> & { quality: number }) {
  const gl = useThree((s) => s.gl)
  const [actors] = useState(() => new Scene())
  const target = useFBO({ type: UnsignedByteType })
  const samples = innerWidth <= 900 ? 0 : Math.min(gl.capabilities.maxSamples, 2)
  useLayoutEffect(() => {
    if (target.samples !== samples) {
      target.dispose()
      target.samples = samples
    }
  }, [samples, target])
  // Render just the body with alpha so reflected and submerged pixels use the exact pose.
  useFrame(({ gl, camera }) => {
    const actor = actors.getObjectByName('Diver')
    if (!actor?.visible) return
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
    const model = assets.model ? loadAvatar(assets.model) : null
    const poster = new TextureLoader().loadAsync(skySrc)
    Promise.all([
      poster,
      model,
      new TextureLoader().loadAsync(canyonSrc),
      new TextureLoader().loadAsync(cavernSrc),
      fonts,
    ])
      .then(([sky, model, canyon, cavern]) => {
        for (const tex of [sky, canyon, cavern]) {
          tex.colorSpace = SRGBColorSpace
          tex.anisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy())
        }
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
      <Impact sky={resources.sky} />
      {createPortal(
        <>
          <hemisphereLight intensity={1.42} color="#bad8ff" groundColor="#0f355f" />
          <directionalLight position={[-2, 3, 5]} intensity={2.75} />
          <directionalLight position={[3, 4, -4]} color="#9aeaff" intensity={16} />
          <Avatar model={resources.model} />
        </>,
        actors,
      )}
    </>
  )
}
function Finish() {
  // Keep the depth attachment alive across reverse seeks. Only the spires write scene depth.
  const lens = useRef<DepthOfFieldEffect>(null)
  useFrame(() => {
    if (lens.current) lens.current.bokehScale = 1.2 * Math.max(0, (journey.portal - 0.75) * 4)
  })
  return (
    <EffectComposer multisampling={2}>
      <DepthOfField ref={lens} focusDistance={9} focusRange={15} bokehScale={0} resolutionScale={0.5} />
      <Bloom mipmapBlur intensity={0.29} luminanceThreshold={0.76} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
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
  const [maxTier] = useState(() => (innerWidth <= 900 || navigator.hardwareConcurrency <= 4 ? 1 : 2))
  const [tier, setTier] = useState(maxTier)
  const [suspended, suspend] = useState(document.hidden)
  useEffect(() => {
    const sync = () => suspend(document.hidden || !!document.querySelector('dialog[open]'))
    const observer = new MutationObserver(sync)
    document
      .querySelectorAll('dialog')
      .forEach((el) => observer.observe(el, { attributeFilter: ['open'] }))
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  const promoted = useRef(false)
  const dpr = tier === 2 ? 1.4 : tier === 1 ? 1 : innerWidth <= 900 ? 0.74 : 0.85
  return (
    <div data-tier={tier} className={drawn ? 'stage live' : 'stage idle'} aria-hidden>
      <Canvas
        camera={{ fov: fieldOfView, position: [0, 0, cameraDistance] }}
        frameloop={drawn && suspended ? 'never' : 'always'}
        dpr={Math.min(dpr, devicePixelRatio)}
        flat
        gl={{ alpha: false, antialias: false, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          ms={220}
          iterations={3}
          threshold={0.65}
          bounds={() => [53, 63]}
          onDecline={({ fps }) => {
            setTier(fps < 30 ? 0 : Math.max(0, tier - 1))
          }}
          onIncline={() => {
            // Allow one recovery after warmup, then avoid rebuilding the composer on every fluctuation.
            if (tier < maxTier && !promoted.current) {
              promoted.current = true
              setTier(tier + 1)
            }
          }}
        />
        {tier === 2 && <Finish />}
        <Stage ready={firstFrame} fail={fail} quality={[0.36, 0.68, 1][tier]} />
      </Canvas>
    </div>
  )
}
