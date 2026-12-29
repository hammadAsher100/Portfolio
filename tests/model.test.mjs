import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import { Bone, Group, Vector3 } from 'three'
import { avatar } from '../src/config/avatar.ts'
import { choreography as c } from '../src/config/poses.ts'
import { viewHeight, altitude, approach, phase, follow, surfaceY } from '../src/lib/entry.ts'
import { poseRig } from '../src/lib/poseRig.ts'

const limbs =
  'Clavicle Upperarm UpperarmTwist01 UpperarmTwist02 Forearm ForearmTwist01 ForearmTwist02 Hand Thigh ThighTwist01 ThighTwist02 Calf CalfTwist01 CalfTwist02 Foot ToeBase'.split(
    ' ',
  )
const names = [
  'Root',
  'Hip',
  'Pelvis',
  'Waist',
  'Spine01',
  'Spine02',
  'NeckTwist01',
  'NeckTwist02',
  'Head',
  ...['L_', 'R_'].flatMap((prefix) => limbs.map((name) => prefix + name)),
]

for (const [path, size] of [
  [avatar.path, 2048],
  [avatar.hd, 4096],
])
  test(path + ' decodes under budget with the original skeleton and topology', async () => {
    assert.ok(statSync(path).size < 5_000_000)
    await MeshoptDecoder.ready
    const io = new NodeIO()
      .registerExtensions(ALL_EXTENSIONS)
      .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
    const root = (await io.read(path)).getRoot()
    assert.deepEqual(
      root.listExtensionsRequired().map((e) => e.extensionName),
      ['EXT_meshopt_compression'],
    )
    assert.equal(root.listAnimations().length, 0)
    const actors = root.listNodes().filter((n) => n.getMesh() && n.getSkin())
    assert.equal(actors.length, 1)
    for (const name of [
      'Sleeve',
      'Cuff',
      'Denim',
      'Palm',
      'Thumb',
      'Digit0',
      'Digit1',
      'Digit2',
      'Digit3',
      'Trainer',
      'Midsole',
      'Rubber',
    ]) {
      const part = root
        .listNodes()
        .find((n) => n.getName() === name)
        ?.getMesh()
      assert.ok(part?.listPrimitives()[0].getAttribute('NORMAL'), name)
    }
    const joints = actors[0].getSkin().listJoints()
    assert.equal(joints.length, 41)
    assert.deepEqual(joints.map((n) => n.getName()).sort(), names.toSorted())
    const parts = actors[0].getMesh().listPrimitives()
    assert.equal(
      parts.reduce((n, p) => n + p.getIndices().getCount() / 3, 0),
      17579,
    )
    assert.ok(parts.every((p) => p.getAttribute('JOINTS_0') && p.getAttribute('WEIGHTS_0')))
    assert.deepEqual(root.listTextures()[0].getSize(), [size, size])
  })

test('quaternion poses are continuous and independent of scroll history at a fixed breathing phase', () => {
  const body = new Group()
  new Group().add(body)
  const bones = names.map((name) => {
    const b = new Bone()
    b.name = name
    body.add(b)
    return b
  })
  const pose = poseRig(body)
  const frame = (q, t, d) => {
    pose(q, t, d, 1.75)
    return [body, ...bones].map((b) => b.quaternion.clone())
  }
  const neutral = frame(0, -1, 0)
  assert.ok(c.reach[1] > 0.5 && c.reach[1] < c.brace[0])
  const start = new Vector3(0, 1, 0).applyQuaternion(neutral[0])
  assert.ok(start.x < -0.6 && start.y > 0.25)
  const reach = frame(c.reach[1], -0.4, 0)
  const axis = new Vector3(0, 1, 0).applyQuaternion(reach[0])
  assert.ok(axis.x < -0.95)
  assert.ok(new Vector3(0, 0, 1).applyQuaternion(reach[0]).y > 0.5)
  for (const prefix of ['L_', 'R_']) {
    const arm = reach[1 + names.indexOf(prefix + 'Upperarm')]
    const lift = new Vector3(0, -1, 0).applyQuaternion(arm).applyQuaternion(reach[0]).y
    assert.ok(prefix === 'L_' ? lift > 0.5 : lift < 0.15)
  }
  for (const phase of ['drift', 'sink']) {
    const seconds = phase === 'drift' ? c.entrySeconds : c.sinkSeconds
    let last
    for (let i = 0; i <= 100; i++) {
      const p = c[phase][0] + ((c[phase][1] - c[phase][0]) * i) / 100
      const [orientation] = phase === 'drift' ? frame(1, p, 0) : frame(1, 1, p)
      if (last) assert.ok((((last.angleTo(orientation) * 180) / Math.PI) * 100) / seconds <= c.turnLimit)
      last = orientation
    }
  }
  const impact = frame(1, 0, 0)
  const drift = frame(1, 0.99, 0)
  const sink = frame(1, 1, 0.78)
  assert.notDeepEqual(drift, sink)
  assert.deepEqual(frame(1, 0, 0), impact)
  assert.deepEqual(frame(c.reach[1], -0.4, 0), reach)
  assert.deepEqual(frame(0, -1, 0), neutral)
  for (const [q, t, d] of [
    [c.reach[1], -0.4, 0],
    [c.brace[0], -0.1, 0],
    [1, 0, 0],
    [1, c.drift[1], 0],
    [1, 1, c.sink[1]],
  ]) {
    const a = frame(q - 0.00001, t - 0.00001, d - 0.00001)
    const b = frame(q + 0.00001, t + 0.00001, d + 0.00001)
    a.forEach((rot, i) => assert.ok(rot.angleTo(b[i]) < 0.002))
  }
})

test('the Blender sheet decodes with contact, impulse and breakup shapes', async () => {
  await MeshoptDecoder.ready
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
  const doc = await io.read('src/scenes/impact.glb')
  const sheet = doc
    .getRoot()
    .listNodes()
    .find((n) => n.getName() === 'EntrySheet')
    .getMesh()
    .listPrimitives()[0]
  assert.equal(sheet.listTargets().length, 2)
  const count = sheet.getAttribute('POSITION').getCount()
  assert.equal(count, sheet.getAttribute('TEXCOORD_0').getCount())
  for (const shape of sheet.listTargets()) assert.equal(shape.getAttribute('POSITION').getCount(), count)
})

test('the braced pose and first splash share one contact frame', () => {
  const impact = c.approachEnd
  assert.equal(approach(impact), 1)
  assert.equal(phase(impact), 0)
  assert.equal(follow(phase(impact)), 0)
  for (const boot of [0.1, 0.18, 0.22]) {
    assert.ok(Math.abs(altitude(impact, boot) - 3 - boot - surfaceY) < 1e-6)
  }
})

test('the model descends monotonically in world space through impact and immersion', () => {
  let previous = Infinity
  for (let i = 0; i <= 500; i++) {
    const fall = i / 500
    const y = altitude(fall, 0.18) - 3 * approach(fall) - follow(phase(fall))
    assert.ok(y < previous)
    previous = y
  }
  assert.ok(previous < surfaceY - 2)
})

test('the camera follows after contact and joins the canyon without a cut', () => {
  assert.equal(follow(-1), 0)
  assert.equal(follow(0), 0)
  assert.ok(Math.abs(follow(1) + 3 + 13 - 19.17) < 1e-6)
  for (let i = 1; i <= 100; i++) assert.ok(follow(i / 100) > follow((i - 1) / 100))
})

test('camera travel carries through impact and settles smoothly on a reverse seek', () => {
  const h = 1e-6
  const speed = (3 * (1 - c.approachEnd)) / c.approachEnd
  assert.ok(Math.abs(follow(h) / h - speed) < 0.001)
  assert.ok((follow(1) - follow(1 - h)) / h < 0.001)
  const samples = Array.from({ length: 201 }, (_, i) => follow(i / 200))
  for (let i = 200; i >= 0; i--) assert.equal(follow(i / 200), samples[i])
})

test('the diver stays within the vertical field of view during the crossing', () => {
  for (let i = 0; i <= 100; i++) {
    const fall = c.approachEnd + ((1 - c.approachEnd) * i) / 100
    const y = altitude(fall, 0.18)
    assert.ok(y > -1.8 && y < 0.5)
  }
})

test('full-body framing leaves room for the portfolio', () => {
  const visibleHeight = viewHeight
  for (const zoom of [c.uprightZoom, c.fallZoom, c.entryZoom, c.sinkZoom]) {
    assert.ok((avatar.height * zoom) / visibleHeight < 0.3)
  }
})

test('the fallback portrait is small and retains transparent edges', async () => {
  const { default: sharp } = await import('sharp')
  const image = await sharp('src/freefall.webp').metadata()
  assert.equal(image.hasAlpha, true)
  assert.equal(image.width, image.height)
  assert.ok(statSync('src/freefall.webp').size < 60000)
})
