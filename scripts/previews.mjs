import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { profile } from '../src/data/profile.ts'
import { certificates } from '../src/data/certificates.ts'
import { projects } from '../src/data/projects.ts'

const paths = new Set([
  ...profile.awards.map((item) => item.link.href),
  ...certificates.flatMap((group) => group.items.map((item) => item.image.src)),
  ...projects.map((item) => item.image.src),
  profile.hero.portrait.src,
])
await mkdir('previews', { recursive: true })
for (const file of paths) {
  const stem = 'previews/' + file.replace(/[^A-Za-z0-9]+/g, '-')
  for (const [size, limit] of [
    [256, 32000],
    [960, 136000],
    [1760, 295000],
  ]) {
    for (let quality = 88; quality >= 28; quality -= 5) {
      const data = await sharp(file)
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        .webp({ quality, effort: 5 })
        .toBuffer()
      if (data.length <= limit) {
        await writeFile(stem + '-' + size + '.webp', data)
        break
      }
      if (quality === 28) throw Error('Image budget exceeded for ' + file)
    }
  }
}
await sharp('og-preview.png').jpeg({ quality: 86, mozjpeg: true }).toFile('previews/social.jpg')
