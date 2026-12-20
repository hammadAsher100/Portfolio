import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'

import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import sharp from 'sharp'
import { mkdirSync, statSync } from 'node:fs'
import { dirname } from 'node:path'
import { avatar } from '../src/config/avatar.ts'

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
const doc = await io.read(avatar.source)
// Preserve skin weights, bind matrices and the exporter coordinate system.
doc.createExtension(EXTMeshoptCompression).setRequired(true)
for (const map of doc.getRoot().listTextures()) {
  const pixels = await sharp(map.getImage())
    .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 95, chromaSubsampling: '4:4:4' })
    .toBuffer()
  map.setImage(pixels).setMimeType('image/jpeg')
}
mkdirSync(dirname(avatar.path), { recursive: true })
await io.write(avatar.path, doc)
console.info(avatar.path, statSync(avatar.path).size, 'bytes')
