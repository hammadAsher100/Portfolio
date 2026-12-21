import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import { copyFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { avatar } from '../src/config/avatar.ts'

const source = resolve(process.argv[2] || avatar.source)
const dir = mkdtempSync(join(tmpdir(), 'hammad-'))
const copy = join(dir, 'copy.glb'),
  fit = join(dir, 'fit.glb')
const blender =
  process.env.BLENDER || (existsSync('D:/Ai/blender.exe') ? 'D:/Ai/blender.exe' : 'blender')
try {
  copyFileSync(source, copy)
  execFileSync(
    blender,
    [
      '-b',
      '--factory-startup',
      '--python-exit-code',
      '1',
      '-P',
      'tools/blender/fit.py',
      '--',
      copy,
      fit,
    ],
    { stdio: 'inherit' },
  )
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready])
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
  const doc = await io.read(fit),
    root = doc.getRoot()
  const joints = (d) =>
    d
      .getRoot()
      .listSkins()[0]
      .listJoints()
      .map((n) => n.getName())
      .sort()
  assert.deepEqual(joints(doc), joints(await io.read(copy)))
  const scan = root
    .listNodes()
    .find((n) => n.getSkin())
    .getMesh()
  assert.equal(scan.listPrimitives()[0].getIndices().getCount(), 17579 * 3)
  assert.equal(root.listTextures().length, 1)
  const map = root.listTextures()[0],
    pixels = map.getImage()
  assert.deepEqual(map.getSize(), [4096, 4096])
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
  for (const [file, size] of [
    [avatar.path, 2048],
    [avatar.hd, 4096],
  ]) {
    assert.notEqual(resolve(file), source)
    const image = await sharp(pixels)
      .resize(size)
      .jpeg({ quality: size === 4096 ? 93 : 86, chromaSubsampling: '4:4:4' })
      .toBuffer()
    map.setImage(image).setMimeType('image/jpeg')
    const data = await io.writeBinary(doc)
    assert.ok(data.length < 5000000)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, data)
    console.info(
      file,
      data.length,
      'bytes',
      root
        .listNodes()
        .map((n) => n.getName())
        .filter((n) => n.includes('Fitted')),
    )
  }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
