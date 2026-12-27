import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { profile } from '../src/data/profile.ts'
import { projects } from '../src/data/projects.ts'
import { certificates } from '../src/data/certificates.ts'

const original = JSON.parse(readFileSync('tests/original.json', 'utf8'))
test('portfolio inventory including project modal fields, links and image paths', () => {
  assert.deepEqual({ ...profile, projects, certificates }, original.content)
})
test('published asset bytes', () => {
  for (const [file, digest] of Object.entries(original.assets)) {
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), digest, file)
  }
})
