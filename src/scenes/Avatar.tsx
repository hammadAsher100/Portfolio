import { choreography as c } from '../config/poses'
import { poseRig } from '../lib/poseRig'
import { dissolveMaterial } from '../lib/dissolve'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { AnimationMixer, Group } from 'three'
import { journey, smooth } from '../lib/journey'
import type { Model } from '../lib/loadAvatar'
import { cameraDistance, viewHeight, altitude, phase, approach, follow } from '../lib/entry'
import { avatar } from '../config/avatar'

function Suit() {
  return (
    <>
      <mesh position-y={0.12}>
        <capsuleGeometry args={[0.26, 0.31, 8, 16]} />
        <meshStandardMaterial color="#255274" />
      </mesh>
      <mesh position={[0, 0.19, -0.23]}>
        <boxGeometry args={[0.45, 0.58, 0.25]} />
        <meshStandardMaterial color="#0b263b" />
      </mesh>
      <mesh position-y={0.71}>
        <sphereGeometry args={[0.31, 32, 20]} />
        <meshStandardMaterial color="#d3ecf8" metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.71, 0.112]} scale={[1, 0.78, 0.84]}>
        <sphereGeometry args={[0.288, 32, 16]} />
        <meshStandardMaterial color="#001322" roughness={0.15} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.8, 0.33]}>
        <boxGeometry args={[0.215, 0.02, 0.024]} />
        <meshBasicMaterial color="#91f6ff" />
      </mesh>
      <mesh position={[0, 0.19, 0.26]}>
        <boxGeometry args={[0.22, 0.12, 0.05]} />
        <meshStandardMaterial color="#a1d4e9" />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.298, 0.71, 0]}>
            <sphereGeometry args={[0.073]} />
            <meshStandardMaterial color="#228aa7" />
          </mesh>
          {[true, false].map((arm) => (
            <group
              key={String(arm)}
              name={(arm ? 'arm' : 'leg') + side}
              position={[side * (arm ? 0.297 : 0.143), arm ? 0.32 : -0.16, 0]}
            >
              <mesh position-y={-0.16}>
                <capsuleGeometry args={[arm ? 0.105 : 0.125, 0.23]} />
                <meshStandardMaterial color="#aacbdc" />
              </mesh>
              <group position-y={-0.36} rotation-x={arm ? -0.65 : 0.58}>
                <mesh position-y={-0.14}>
                  <capsuleGeometry args={[arm ? 0.09 : 0.11, 0.22]} />
                  <meshStandardMaterial color="#416782" />
                </mesh>
                <mesh position-y={-0.23} rotation-x={Math.PI / 2}>
                  <torusGeometry args={[arm ? 0.085 : 0.105, 0.018, 6, 16]} />
                  <meshBasicMaterial color="#55eaff" />
                </mesh>
                <mesh position={[0, -0.37, arm ? 0 : 0.05]} scale={[1, 1, arm ? 1 : 1.6]}>
                  <sphereGeometry args={[arm ? 0.087 : 0.118]} />
                  <meshStandardMaterial color="#0b2336" />
                </mesh>
              </group>
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

export function Avatar({ model }: { model: Model | null }) {
  const puppet = useRef<ReturnType<typeof poseRig> | null>(null)
  const body = useRef<Group>(null!)
  useLayoutEffect(() => {
    const root = body.current
    puppet.current =
      model?.bones === 41 && !model.animations.length && root.getObjectByName('L_Upperarm')
        ? poseRig(root)
        : null
    const update = dissolveMaterial(root, !!model && !model.bones)
    const arms = [root.getObjectByName('arm-1'), root.getObjectByName('arm1')]
    const legs = [root.getObjectByName('leg-1'), root.getObjectByName('leg1')]
    const mixer = model?.bones ? new AnimationMixer(model.scene) : null
    const clips = model?.animations
    const fall = clips?.find((c) => c.name === avatar.animations.fall) ?? clips?.[0]
    const sink = clips?.find((c) => c.name === avatar.animations.sink) ?? clips?.[1] ?? fall
    const a = fall && mixer?.clipAction(fall).play()
    const b = sink && mixer?.clipAction(sink).play()
    rig.current = (t, d, wet) => {
      update(t)
      if (mixer && !puppet.current) {
        if (a && b && a !== b) {
          a.setEffectiveWeight(1 - wet)
          b.setEffectiveWeight(wet)
        }
        mixer.update(d)
      } else if (!model) {
        for (let i = 0; i < 2; i++) {
          const arm = arms[i]!,
            leg = legs[i]!,
            sign = i * 2 - 1
          arm.rotation.z = sign * (2.27 - wet * 0.82 + 0.57 * Math.sin(t * 2.45 + sign))
          arm.rotation.x = 0.43 * Math.cos(t * 2.1 + sign)
          leg.rotation.x = -0.26 + (0.13 + 0.38 * wet) * Math.sin(t * 2.4 + sign)
          leg.rotation.z = sign * (0.13 + wet * (0.22 + 0.16 * Math.cos(t * 1.7)))
        }
      }
    }
    return () => {
      mixer?.stopAllAction()
      if (mixer && model) mixer.uncacheRoot(model.scene)
    }
  }, [model])
  const rig = useRef<(t: number, d: number, wet: number) => void>(() => {})
  useFrame(({ clock, camera, size }, delta) => {
    const { fall, depth } = journey
    const object = body.current
    const t = phase(fall),
      q = approach(fall)
    const wet = smooth(t),
      under = smooth((t - 0.29) / 0.62)
    const shake = t > 0 ? Math.sin(t * 42) * Math.exp(-14 * t) * 0.026 : 0
    camera.position.set(shake * 0.4, -q * 3 - follow(t) - depth * 13 + shake, cameraDistance)
    if (depth === 1) {
      const path = journey.route
      camera.position.set(
        Math.sin(path * 2.25) * 1.45,
        -19.17 + Math.sin(path * 2.8) * 0.8,
        cameraDistance - path * 7,
      )
    }
    object.visible = depth < 1
    if (!object.visible) return
    const aspect = size.width / size.height
    const stacked = size.width <= 650 && size.height > 500
    const offset = stacked ? 0 : 1
    const idle = clock.elapsedTime
    const floating = 1 - smooth((q - c.brace[0]) / (1 - c.brace[0]))
    const zoom = c.entryZoom + (c.fallZoom - c.entryZoom) * floating + (c.sinkZoom - c.entryZoom) * under
    const frame = c.uprightZoom + (zoom - c.uprightZoom) * c.easing(Math.min(1, q / c.reach[1]))
    const scale = Math.min(frame, aspect * (stacked ? 1.13 : 0.78))
    const side =
      0.237 *
      viewHeight *
      aspect *
      offset *
      (1 - smooth((q - 0.13) / 0.87) + smooth((t - 0.65 + depth) / 0.4))
    const sway = Math.sin(idle * 0.52 + depth * 3) * c.sway * (1 - depth * 0.6)
    const lift =
      Math.cos(idle * 0.85) * 0.065 * (floating + under) + (stacked ? 0.58 * (1 - smooth(q / 0.84)) : 0)
    object.position.set(
      side + sway * (floating + under),
      camera.position.y + altitude(fall, 0.265 * scale) + lift - under * depth * 0.79,
      0,
    )
    journey.actorX = 0.5 + (object.position.x - camera.position.x) / (viewHeight * aspect)
    journey.actorY = 0.5 + (object.position.y - camera.position.y) / viewHeight
    object.scale.setScalar(scale * (1 - 0.29 * smooth(depth)))
    if (!puppet.current) object.rotation.set(-0.2, 0.3 + depth * 4, 0.25)
    rig.current(idle, delta, wet)
    puppet.current?.(q, t, depth, idle)
  }, -2)
  return (
    <group name="Diver" ref={body}>
      {model ? <primitive object={model.scene} /> : <Suit />}
    </group>
  )
}
