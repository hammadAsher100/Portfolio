import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptEncoder } from 'meshoptimizer'
import { NodeIO } from '@gltf-transform/core'
import assert from 'node:assert/strict'

const target = resolve('src/scenes/impact.glb')
const blender =
  process.env.BLENDER || (existsSync('D:/Ai/blender.exe') ? 'D:/Ai/blender.exe' : 'blender')
execFileSync(
  blender,
  ['-b', '--factory-startup', '--python-exit-code', '1', '-P', 'tools/blender/splash.py', '--', target],
  { stdio: 'inherit' },
)
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(target)
doc.createExtension(EXTMeshoptCompression).setRequired(true)
const mesh = doc.getRoot().listMeshes()[0]
assert.equal(mesh.listPrimitives()[0].listTargets().length, 2)
await io.write(target, doc)
console.log('Blender splash', statSync(target).size, 'bytes')
