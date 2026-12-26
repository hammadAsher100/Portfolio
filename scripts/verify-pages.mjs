import { readFileSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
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
