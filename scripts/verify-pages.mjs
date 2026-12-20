import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const files = readdirSync('site')
const initial = files.filter((name) => /^(index|Progress|three\.core|ocean)-.*\.js$/.test(name))
const bytes = initial.reduce((sum, name) => sum + gzipSync(readFileSync('site/' + name)).length, 0)
console.log('Initial JS, including loading manager:', bytes, 'bytes gzip')
assert.ok(bytes > 0 && bytes < 300000)
for (const [, name] of readFileSync('index.html', 'utf8').matchAll(
  /(?:href|src)="\.\/site\/([^"]+)"/g,
)) {
  assert.ok(existsSync('site/' + name), name)
}
