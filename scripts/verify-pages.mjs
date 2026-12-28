import { readFileSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { profile } from '../src/data/profile.ts'
import { projects } from '../src/data/projects.ts'
import { certificates } from '../src/data/certificates.ts'
import { avatar } from '../src/config/avatar.ts'

// Count static dependencies of both first-load entrypoints, including shared chunks exactly once.
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))
const initial = new Set()
function collect(name) {
  const chunk = manifest[name]
  assert.ok(chunk, name)
  if (initial.has(chunk.file)) return
  initial.add(chunk.file)
  for (const dependency of chunk.imports ?? []) collect(dependency)
}
collect('index.html')
collect('src/scenes/Progress.tsx')
let bytes = 0
for (const file of initial) bytes += gzipSync(readFileSync('dist/' + file)).length
console.log('Initial JS including loading manager', bytes, 'bytes gzip')
assert.ok(bytes > 0 && bytes < 300000)
for (const base of ['', 'dist/']) {
  for (const [, name] of readFileSync(base + 'index.html', 'utf8').matchAll(
    /(?:href|src)="\.\/site\/([^"]+)"/g,
  ))
    assert.ok(existsSync(base + 'site/' + name), name)
}
for (const path of [avatar.path, avatar.hd])
  assert.ok(readFileSync('dist/' + path).equals(readFileSync(path)), path)

for (const path of [avatar.path, avatar.hd]) {
  assert.ok(readFileSync(path).length < 5000000, 'Oversized model ' + path)
}
const canonical = 'https://portfolio.hammadasher.workers.dev/'
const html = readFileSync('dist/index.html', 'utf8')
assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
assert.ok(!html.includes('telephone'))
assert.ok(html.includes('Content-Security-Policy'))
for (const path of ['index.html', ...Object.values(manifest).map((chunk) => chunk.file)]) {
  assert.ok(
    readFileSync(path).equals(readFileSync('dist/' + path)),
    path + ' differs from the build. Run npm run pages and commit the generated files.',
  )
}
const inventory = JSON.parse(readFileSync('tests/original.json', 'utf8'))
for (const url of inventory.urls) {
  if (!url.startsWith('#') && !url.includes(':')) assert.ok(existsSync('dist/' + url), url)
}
const photos = new Set([
  profile.hero.portrait.src,
  ...profile.awards.map((a) => a.link.href),
  ...projects.map((p) => p.image.src),
  ...certificates.flatMap((g) => g.items.map((i) => i.image.src)),
])
for (const path of photos) {
  const stem = path.replace(/[^A-Za-z0-9]+/g, '-')
  for (const size of [256, 960, 1760]) {
    const image = 'dist/previews/' + stem + '-' + size + '.webp'
    assert.ok(readFileSync(image).length <= 300000, image)
  }
}
for (const asset of [
  'previews/social.jpg',
  ...Object.values(manifest)
    .map((c) => c.file)
    .filter((f) => f.endsWith('.webp')),
]) {
  assert.ok(readFileSync('dist/' + asset).length <= 300000, asset)
}
