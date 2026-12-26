import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'
const [stage = 'review', mode = 'full'] = process.argv.slice(2)
const browser = await chromium.launch(
  process.env.GPU ? { channel: 'chromium' } : { args: ['--enable-unsafe-swiftshader'] },
)
const home = process.env.URL || 'http://localhost:5173/'
const positions = Array.from({ length: 11 }, (_, i) => i * 10)
const shots = [
  0, 0.55, 0.64, 0.73, 0.82, 0.91, 1, 1.36, 1.9, 2.4, 2.92, 3.12, 3.23, 3.31, 3.43, 3.6, 3.8, 4, 4.24,
  4.55, 5, 5.5, 5.85, 6.5, 7.5, 8.5, 9.5, 10.5, 11.5, 12, 12.4, 12.8, 13.2,
]
async function sheet(dir, names, key, width, height) {
  const w = width > 1000 ? 336 : 158,
    h = Math.round((w * height) / width)
  const cols = width > 1000 ? 3 : 6
  const list = await Promise.all(
    names.map(async (name, i) => ({
      input: await sharp(dir + '/' + name + '.jpg')
        .resize(w, h)
        .png()
        .toBuffer(),
      left: (i % cols) * w,
      top: Math.floor(i / cols) * h,
    })),
  )
  await sharp({
    create: {
      width: cols * w,
      height: h * Math.ceil(names.length / cols),
      channels: 3,
      background: '#00111a',
    },
  })
    .composite(list)
    .jpeg({ quality: 90 })
    .toFile(dir + '/' + key + '.jpg')
}
for (const [width, height] of [
  [1440, 900],
  [390, 844],
]) {
  if (process.env.W && +process.env.W !== width) continue
  const dir = '.cache/review/' + stage + '/' + width
  mkdirSync(dir, { recursive: true })
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 500 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' || /unavailable|Entry sheet could not load/.test(m.text()))
      errors.push(m.text())
  })
  await page.goto(home)
  await page.waitForSelector('h1')
  await page.waitForSelector('.loader', { state: 'detached' })
  await page.screenshot({ type: 'jpeg', quality: 91, path: dir + '/cover.jpg' })
  await page.mouse.wheel(0, 50)
  await page.waitForSelector('.stage.live', { timeout: 45000 }).catch((e) => {
    console.error(errors)
    throw e
  })
  const info = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      sections: Object.fromEntries(
        [...document.querySelectorAll('main section')].map((s) => [s.id, s.offsetTop]),
      ),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }
  })
  const save = () => writeFileSync(dir + '/report.json', JSON.stringify({ ...info, errors }, null, 2))
  const frame = async (name, y) => {
    await page.evaluate(async (y) => {
      scrollTo(0, y)
      for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame)
    }, y)
    await page.screenshot({ type: 'jpeg', quality: 91, path: dir + '/' + name + '.jpg' })
  }
  if (mode === 'entry' || mode === 'full') {
    for (let row = 0; row < 4; row++) {
      const names = []
      for (let j = 0; j < 12; j++) {
        const i = row * 12 + j,
          name = 'entry' + String(i).padStart(2, '0')
        await frame(name, Math.round((3.16 + i * 0.036) * height))
        names.push(name)
      }
      await sheet(dir, names, 'impact' + row, width, height)
    }
  }
  if (mode === 'sample') {
    const names = []
    for (const i of [3, 8, 11, 15, 20, 23, 26, 28, 29]) {
      const name = 's' + i
      await frame(name, Math.round(shots[i] * height))
      names.push(name)
    }
    await sheet(dir, names, 'samples', width, height)
  }
  if (['full', 'world', 'portal'].includes(mode)) {
    const iris = []
    for (const v of [0.1, 0.3, 0.44, 0.55, 0.69, 0.9]) {
      const name = 'iris' + v
      iris.push(name)
      await frame(name, Math.round(info.sections.about - (1.85 - v * 1.35) * height))
    }
    await sheet(dir, iris, 'opening', width, height)
  }
  if (mode === 'full' || mode === 'world') {
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
    for (const p of positions) await frame('p' + p, Math.round((max * p) / 100))
    await sheet(
      dir,
      positions.map((n) => 'p' + n),
      'page',
      width,
      height,
    )
    save()
    console.log(width, 'page', errors)
  }
  if (mode === 'full' || mode === 'hero') {
    const names = []
    for (const [i, v] of shots.entries()) {
      const name = 'f' + String(i).padStart(2, '0')
      names.push(name)
      await frame(name, Math.round(v * height))
    }
    for (let i = 0; i < 3; i++)
      await sheet(dir, names.slice(i * 11, i * 11 + 11), 'film' + i, width, height)
    // The fall and the submerged view must differ even after a reverse seek from the gallery.
    const thumbnail = (n) =>
      sharp(dir + '/f' + n + '.jpg')
        .resize(32, 32)
        .removeAlpha()
        .raw()
        .toBuffer()
    const [fall, sink] = await Promise.all([thumbnail('08'), thumbnail('20')])
    info.sceneDelta = fall.reduce((sum, v, i) => sum + Math.abs(v - sink[i]), 0) / fall.length
    if (info.sceneDelta < 6) errors.push('Frozen scene between fall and descent')
    info.frameOffsets = shots
    save()
  }
  if (mode === 'full' || mode === 'bench') {
    info.timing = await page.evaluate(async () => {
      scrollTo(0, 0)
      for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame)
      const times = []
      for (let i = 0; i <= 75; i++) {
        scrollTo(0, (innerHeight * 13 * i) / 75)
        times.push(await new Promise(requestAnimationFrame))
      }
      const ms = times
        .slice(1)
        .map((t, i) => t - times[i])
        .sort((a, b) => a - b)
      const avg = (times.at(-1) - times[0]) / ms.length
      return { frames: ms.length, mean: avg, p50: ms[37], p95: ms[71], fps: 1000 / avg }
    })
  }
  info.tier = await page.locator('.stage').getAttribute('data-tier')
  info.overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  console.log(width, info.renderer, info.tier, info.timing, errors)
  save()
  if (errors.length) process.exitCode = 1
  await page.close()
}
await browser.close()
