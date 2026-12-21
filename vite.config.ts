import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readFileSync, cpSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { avatar } from './src/config/avatar'

const original = 'https://hammadasher100.github.io/Portfolio/'
const host = new URL(process.env.SITE_URL || original)
if (host.protocol !== 'https:' || host.search || host.hash || host.username || host.password)
  throw Error('SITE_URL must be a public HTTPS URL without credentials, query or fragment')
const site = host.href.replace(/\/?$/, '/')
const metadata = (path: string) => readFileSync(path, 'utf8').replaceAll(original, () => site)

const folder = 'models'
const candidates = existsSync(folder) ? readdirSync(folder).filter((name) => /\.glb$/i.test(name)) : []
const model = existsSync(avatar.path)
  ? avatar.path
  : candidates.length === 1
    ? folder + '/' + candidates[0]
    : null
const hd = existsSync(avatar.hd) ? avatar.hd : null
const audio = 'audio/ocean.mp3'
const sound = existsSync(audio) ? audio : null

if (!model) console.info('No ' + avatar.path + ' found. Using the procedural avatar.')
else console.info('Loading', model, statSync(model).size, 'bytes')
export default defineConfig({
  base: './',
  define: {
    __HD__: JSON.stringify(hd),
    __MODEL__: JSON.stringify(model),
    __SOUND__: JSON.stringify(sound),
  },
  build: { manifest: true, assetsDir: 'site', chunkSizeWarningLimit: 1500 },
  plugins: [
    react(),
    {
      name: 'pages-shell',
      transformIndexHtml: { order: 'pre', handler: () => metadata('src/data/shell.html') },
      configureServer(server) {
        server.watcher.on('all', (event, path) => {
          if (event !== 'change' && /\.(glb|mp3)$/i.test(path)) void server.restart()
        })
      },
      closeBundle() {
        for (const name of ['robots.txt', 'sitemap.xml']) writeFileSync('dist/' + name, metadata(name))
        for (const file of [
          'images',
          'certificates',
          '404.html',

          'Hammad_Asher_Resume.pdf',
          'favicon.png',
          'apple-touch-icon.png',
          'og-preview.png',
          model,
          hd,
          sound,
        ]) {
          if (file && existsSync(file)) cpSync(file, 'dist/' + file, { recursive: true })
        }
      },
    },
  ],
})
