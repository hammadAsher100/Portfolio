import { cpSync, existsSync, readdirSync, unlinkSync } from 'node:fs'
import { build } from 'vite'

// Pages serves the root of main. Only retire Vite's previously generated chunks.
await build()
const output = 'dist/site'
const built = new Set(readdirSync(output))
if (existsSync('site')) {
  for (const filename of readdirSync('site')) {
    if (!built.has(filename) && /-[\w-]{8}\.(js|css|woff2|webp)$/.test(filename))
      unlinkSync('site/' + filename)
  }
}
cpSync(output, 'site', { recursive: true })
if (existsSync('dist/decoders')) cpSync('dist/decoders', 'decoders', { recursive: true })
cpSync('dist/index.html', 'index.html')
