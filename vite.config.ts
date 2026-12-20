import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, cpSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { avatar } from './src/config/avatar'

const folder = 'models'
const candidates = existsSync(folder) ? readdirSync(folder).filter((name) => /\.glb$/i.test(name)) : []
const model = existsSync(avatar.path)
  ? avatar.path
  : candidates.length === 1
    ? folder + '/' + candidates[0]
    : null
const audio = 'audio/ocean.mp3'
const sound = existsSync(audio) ? audio : null
const libs = 'node_modules/three/examples/jsm/libs/'
if (!model) console.info('No ' + avatar.path + ' found. Using the procedural avatar.')
else console.info('Loading', model, statSync(model).size, 'bytes')
export default defineConfig({
  base: './',
  define: { __MODEL__: JSON.stringify(model), __SOUND__: JSON.stringify(sound) },
  build: { assetsDir: 'site', chunkSizeWarningLimit: 1500 },
  plugins: [
    react(),
    {
      name: 'pages-shell',
      transformIndexHtml: { order: 'pre', handler: () => readFileSync('src/data/shell.html', 'utf8') },
      configureServer(server) {
        server.middlewares.use('/decoders', (req, _res, next) => {
          req.url = '/' + libs + req.url?.slice(1)
          next()
        })
        server.watcher.on('all', (event, path) => {
          if (event !== 'change' && /\.(glb|mp3)$/i.test(path)) void server.restart()
        })
      },
      closeBundle() {
        for (const file of [
          'images',
          'certificates',
          '404.html',
          'robots.txt',
          'sitemap.xml',
          'Hammad_Asher_Resume.pdf',
          'favicon.png',
          'apple-touch-icon.png',
          'og-preview.png',
          model,
          sound,
        ]) {
          if (file && existsSync(file)) cpSync(file, 'dist/' + file, { recursive: true })
        }
        if (model) {
          mkdirSync('dist/decoders', { recursive: true })
          for (const sub of ['basis', 'draco/gltf'])
            cpSync(libs + sub, 'dist/decoders/' + sub, { recursive: true })
        }
      },
    },
  ],
})
