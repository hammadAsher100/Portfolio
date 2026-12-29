import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { choreography } from '../src/config/poses'
import { projects, projectById } from '../src/data/projects'
import { profile } from '../src/data/profile'

const original: { text: string[]; urls: string[] } = JSON.parse(
  readFileSync('tests/original.json', 'utf8'),
)
async function load(page: Page) {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('./')
  await expect(page.locator('#hero h1')).toBeVisible()
  await expect(page.locator('.loader')).toHaveCount(0)
  return errors
}

test('cinematic loads, visits all sections and returns to the surface', async ({ page }) => {
  await page.setViewportSize({ width: 950, height: 650 })
  const models: string[] = []
  let decoded = false
  page.on('response', (res) => {
    if (res.url().endsWith('Hammad_4k.glb') && res.ok()) models.push(res.url())
  })
  page.on('console', (message) => {
    if (message.text().startsWith('Avatar GLB')) decoded = true
  })
  const errors = await load(page)
  await expect(page.locator('.stage.live canvas')).toBeVisible()
  expect(await page.locator('.sound').getAttribute('aria-pressed')).toBe('false')
  await expect(page.locator('.stage')).toHaveCSS('pointer-events', 'none')
  expect(models).toHaveLength(1)
  expect(decoded).toBe(true)
  await page.mouse.wheel(0, 100)
  const end = await page
    .locator('#achievements')
    .evaluate((el) => (el as HTMLElement).offsetTop - innerHeight * 0.55)
  const hit = choreography.approachEnd
  const { default: sharp } = await import('sharp')
  const waterSamples: number[] = []
  for (const fraction of [0.22, hit - 0.02, hit, hit + 0.065, 0.71, 0.96, 1.25, 0.69, hit, 0.26]) {
    const y = end * fraction
    await page.evaluate(async (y) => {
      scrollTo(0, y)
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      )
    }, y)
    await expect(page.locator('.stage.live canvas')).toBeVisible()
    if (fraction === hit || fraction === 0.96) {
      // A live canvas can still show a frozen sky after a quality change.
      // Sample the moonlit horizon away from the diver in both scroll directions.
      const strip = await page.screenshot({ clip: { x: 735, y: 370, width: 115, height: 48 } })
      const stats = await sharp(strip).stats()
      waterSamples.push(stats.channels[0].mean)
    }
  }
  const [entry, underwater, reverse] = waterSamples
  expect(Math.min(entry, reverse)).toBeGreaterThan(underwater + 20)
  await expect(page.locator('.flight-note')).toBeInViewport()
  await expect(page.locator('.flight-note')).toHaveCSS('opacity', '1')
  const chapters = page.locator('main section')
  await expect(chapters).toHaveCount(9)
  for (const chapter of await chapters.all()) {
    await chapter.evaluate((el) => el.scrollIntoView())
    await expect(chapter).toBeInViewport()
  }
  await expect(page.locator('.location-count')).toHaveText('07 / 07')
  const print = page.locator('.print').first()
  await print.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const box = (await print.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.9, box.y + 80)
  await page.mouse.down()
  await page.mouse.move(8, box.y + 80, { steps: 6 })
  await page.mouse.up()
  await expect(page.locator('.rail-position').first()).toContainText('02 /')
  await expect(page.locator('.lightbox')).toBeHidden()
  await page.locator('.wordmark').click()
  await expect(page.locator('h1')).toBeInViewport()
  await expect(page.locator('.stage.live canvas')).toBeVisible()
  expect(errors).toEqual([])
})

test('mobile shows the cover before loading the 2K actor on demand', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const models: string[] = []
  page.on('request', (req) => {
    if (req.url().endsWith('.glb')) models.push(req.url())
  })
  const errors = await load(page)
  await expect(page.locator('h1')).toBeInViewport()
  expect(models).toEqual([])
  expect(
    await page.locator('.stage.idle').evaluate((el) => getComputedStyle(el, '::after').backgroundImage),
  ).toContain('freefall')
  await page.mouse.wheel(0, 200)
  await expect(page.locator('.stage.live canvas')).toBeVisible()
  expect(models.filter((url) => url.endsWith('Hammad_model.glb'))).toHaveLength(1)
  expect(models.some((url) => url.endsWith('Hammad_4k.glb'))).toBe(false)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  expect(errors).toEqual([])
})

test('mobile reduced motion preserves all text, URLs and project detail fields', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = await load(page)
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('#hero .still')).toBeInViewport()
  await expect(page.locator('.flight-note')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  const links = await page
    .locator('a[href]')
    .evaluateAll((els) => els.map((el) => el.getAttribute('href')))
  expect(original.urls.filter((url) => !links.includes(url))).toEqual([])
  const normalize = (text: string) => text.replace(/\s+/g, '')
  let rendered = normalize((await page.locator('body').textContent()) ?? '')
  for (const p of projects) {
    await page.getByRole('button', { name: p.title, exact: true }).click()
    const dialog = page.locator('.project-modal')
    await expect(dialog).toBeVisible()
    const details = await dialog.innerText()
    for (const line of p.details) expect(details).toContain(line)
    rendered += normalize(details)
    await page.keyboard.press('Escape')
  }
  expect(original.text.filter((text) => !rendered.includes(normalize(text)))).toEqual([])
  await page.locator('.work-index a').nth(2).click()
  await expect(page.locator('#work-3')).toBeInViewport()
  await page.locator('.print').first().click()
  await expect(page.locator('.lightbox img')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Next certificate' }).first().click()
  await expect
    .poll(() =>
      page
        .locator('.rail-track')
        .first()
        .evaluate((el) => el.scrollLeft),
    )
    .toBeGreaterThan(0)
  await page.getByRole('button', { name: 'Toggle menu' }).click()
  await page.locator('.menu-panel a[href="#skills"]').click()
  await expect(page.locator('#skills')).toBeInViewport()
  await page.locator('.star-map a').nth(3).press('Enter')
  await expect(page.locator('#skill-3')).toBeInViewport()
  expect(errors).toEqual([])
})

test('no WebGL, fragment links, search, filtering and mock submission', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'OffscreenCanvas', { value: undefined })
    const original = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (this: HTMLCanvasElement, type: string) {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type])
      },
    })
  })
  const errors = await load(page)
  await expect(page.locator('.stage')).toHaveCount(0)
  await page.locator('nav a[href="#projects"]').click()
  await expect(page.locator('#projects')).toBeInViewport()
  await page.locator('.filters').getByText('Web', { exact: true }).click()
  await expect(page.locator('#projects>.project')).toHaveCount(2)
  await page.locator('.toolbar input').fill('MediCore')
  await expect(page.locator('#projects>.project')).toHaveCount(1)
  await page.keyboard.press('Control+k')
  await expect(page.locator('.palette')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.route(profile.form.action, (route) => route.fulfill({ json: { ok: true } }))
  for (const field of profile.form.fields)
    await page.locator('#' + field.id).fill(field.type === 'email' ? 'test@example.com' : 'Playwright')
  await page.locator('.send').click()
  await expect(page.locator('form [role=status]')).toHaveText(profile.form.success)
  expect(errors).toEqual([])
})

test('both opening shortcuts work on a small phone without animation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors = await load(page)
  for (const id of ['projects', 'contact']) {
    const link = page.locator('.hero-links a[href="#' + id + '"]')
    await expect(link).toBeInViewport()
    await link.click()
    await expect(page.locator('#' + id)).toBeInViewport()
    await page.locator('.wordmark').click()
  }
  expect(errors).toEqual([])
})

test('featured preview, gallery layouts and keyboard navigation follow the chosen projects', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 810 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const errors = await load(page)
  const dialog = page.locator('.project-modal')
  await page.getByRole('button', { name: 'Show next featured project' }).click()
  await page.getByRole('button', { name: /Selected work.*Alzheimer/ }).click()
  await expect(dialog).toHaveAccessibleName(projects[1].title)
  await page.keyboard.press('ArrowLeft')
  await expect(dialog).toHaveAccessibleName(projects[0].title)
  await dialog.getByRole('button', { name: 'Close project' }).click()
  await expect(page.locator('.featured-link')).toBeFocused()
  await page.locator('.hero-links a[href="#projects"]').click()
  const section = page.locator('#projects')
  await section.getByRole('button', { name: 'Details', exact: true }).click()
  await expect(section.locator('article .copy p').first()).toBeVisible()
  await section.getByRole('button', { name: 'Gallery', exact: true }).click()
  await expect(section.locator('article .copy p').first()).toBeHidden()
  await section.locator('.filters').getByText('Web', { exact: true }).click()
  const matches = await section
    .locator('.artwork')
    .evaluateAll((els) => els.map((el) => el.getAttribute('aria-label')!))
  expect(matches).toHaveLength(2)
  await section.locator('.artwork').first().click()
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toHaveAccessibleName(matches[1])
  await dialog.getByRole('button', { name: 'Next project' }).click()
  await expect(dialog).toHaveAccessibleName(matches[0])
  await page.keyboard.press('Escape')
  await section.getByRole('searchbox').fill('no such project')
  await expect(section.locator('.result-count')).toContainText('No matching projects')
  await section.getByRole('button', { name: /Clear filters/ }).click()
  await expect(section.locator('.artwork')).toHaveCount(projects.length)
  expect(errors).toEqual([])
})

test('experience, skill examples, certificate zoom and email copying on mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copied = text
        },
      },
    })
  })
  const errors = await load(page)
  await page.locator('.menu').click()
  await page.locator('.menu-panel a[href="#experience"]').click()
  await expect(page.locator('#experience-heading')).toBeInViewport()
  const launchpad = page.getByRole('button', { name: /Bahria Launchpad/ })
  await launchpad.click()
  await expect(launchpad).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#story-1 a')).toHaveAttribute('href', profile.awards[3].link.href)
  await page.locator('#skill-1 .skill-example').click()
  await expect(page.locator('.project-modal')).toHaveAccessibleName(projects[1].title)
  await page.keyboard.press('Escape')
  const rail = page.locator('.rail').first()
  await rail.locator('.rail-index button').nth(2).click()
  await expect(rail.locator('.rail-position')).toContainText('03 / 07')
  await rail.locator('[data-front=true] .print').click()
  const viewer = page.locator('.lightbox')
  await expect(viewer.locator('.print-nav')).toContainText('03 / 11')
  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await expect(viewer.getByRole('button', { name: 'Zoom out' })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(viewer.locator('.print-nav')).toContainText('02 / 11')
  await expect(viewer.getByRole('button', { name: 'Zoom in' })).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Copy email' }).click()
  await expect(page.locator('.copy-email')).toHaveText('Copied')
  await expect(page.locator('html')).toHaveAttribute('data-copied', profile.contact[0].link.label)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  expect(errors).toEqual([])
})

test('profile code, related coursework and original award evidence on a narrow phone', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 650 })
  const errors = await load(page)
  await page.locator('.bio-switch button').last().click()
  await expect(page.locator('#source pre')).toBeVisible()
  await expect(page.locator('#source code')).toHaveText(profile.hero.code)
  const lines = page.locator('#source .python-line')
  await expect(lines).toHaveCount(profile.hero.code.split('\n').length)
  const tops = await lines.evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().top))
  expect(tops.every((top, i) => !i || top > tops[i - 1])).toBe(true)
  await expect(page.locator('#intro')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.locator('.bio-switch button').first().click()
  await expect(page.locator('#intro')).toBeVisible()
  for (const [i, project] of [projectById('medimind'), projectById('bank')].entries()) {
    await page.locator('.study-project').nth(i).click()
    await expect(page.locator('.project-modal')).toHaveAccessibleName(project.title)
    await page.keyboard.press('Escape')
  }
  await page.locator('#award-1 .award-steps a').last().click()
  await expect(page.locator('#award-4')).toBeInViewport()
  const trigger = page.locator('#award-4 .inspect-award')
  await trigger.click()
  const dialog = page.locator('.award-viewer')
  await expect(dialog).toHaveAccessibleName(profile.awards[3].title)
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('img')).toHaveAttribute('src', profile.awards[0].link.href)
  await dialog.getByRole('button', { name: 'Previous award' }).click()
  await expect(dialog.locator('a')).toHaveAttribute('href', profile.awards[3].link.href)
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  expect(errors).toEqual([])
})

test('technology controls, award photos and completed diploma', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  const errors = await load(page)
  const keys = page.locator('.stack-key')
  await expect(keys).toHaveCount(10)
  for (const [index, name] of profile.stack.entries()) {
    await keys.nth(index).click()
    await expect(page.locator('#stack-caption strong')).toHaveText(name)
    await expect(keys.nth(index)).toHaveAttribute('aria-pressed', 'true')
  }
  await page.keyboard.press('ArrowDown')
  await expect(keys.first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(keys.nth(5)).toBeFocused()
  for (const i of [1, 2]) {
    await page.locator('#award-' + (i + 1) + ' .inspect-award').click()
    const photo = page.locator('.award-viewer img')
    await expect(photo).toHaveAttribute('src', profile.awards[i].link.href)
    await photo.evaluate((img: HTMLImageElement) => img.decode())
    await page.keyboard.press('Escape')
  }
  await expect(page.locator('.diploma')).toHaveAttribute('href', 'certificates/SMIT_certificate.jpg')
  const rail = page.locator('.rail').last()
  await rail.locator('.rail-index button').last().click()
  await expect(rail.locator('.rail-position')).toContainText('04 / 04')
  await rail.locator('[data-front=true] .print').click()
  await expect(page.locator('.lightbox img')).toHaveAttribute('src', 'certificates/SMIT_certificate.jpg')
  await expect(page.locator('.print-nav')).toContainText('11 / 11')
  await page.keyboard.press('Escape')
  await page.locator('.surface-link').click()
  await expect(page.locator('h1')).toBeInViewport()
  expect(errors).toEqual([])
})

test('audio waits for consent, loops decoded waves, responds to controls and stops', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (
        this.loop &&
        this.buffer &&
        this.buffer.duration > 20 &&
        this.buffer.getChannelData(0).some((sample) => Math.abs(sample) > 0.001)
      ) {
        document.body.dataset.ocean = this.context.state
        this.context.onstatechange = () => {
          document.body.dataset.ocean = this.context.state
        }
      }
      start.apply(this, args)
    }
    const tone = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      document.body.dataset.effects = String(Number(document.body.dataset.effects || 0) + 1)
      tone.apply(this, args)
    }
  })
  const requests: string[] = []
  page.on('request', (r) => {
    if (r.url().endsWith('/audio/ocean.mp3')) requests.push(r.url())
  })
  const errors = await load(page)
  expect(requests).toHaveLength(0)
  const sound = page.locator('.sound')
  await sound.click()
  await expect(page.locator('body')).toHaveAttribute('data-ocean', 'running')
  expect(requests).toHaveLength(1)
  await expect(sound).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.cycle').click()
  await expect(page.locator('body')).toHaveAttribute('data-effects', '2')
  await sound.click()
  await expect(page.locator('body')).toHaveAttribute('data-ocean', 'closed')
  await page.locator('.cycle').click()
  await expect(page.locator('body')).toHaveAttribute('data-effects', '2')
  expect(errors).toEqual([])
})

test('pause removes cinematic motion, survives reload and can be reversed', async ({ page }) => {
  await load(page)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await expect(page.locator('html')).toHaveClass(/paused/)
  await expect(page.locator('.stage')).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Resume animation' })).toBeVisible()
  await expect(page.locator('.stage')).toHaveCount(0)
  await page.getByRole('button', { name: 'Resume animation' }).click()
  await expect(page.locator('.stage')).toHaveCount(1)
})

for (const failure of ['blocked', 'stalled']) {
  test('static content after a ' + failure + ' model', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 810 })
    await page.route('**/Hammad_model.glb', (route) =>
      failure === 'blocked' ? route.abort() : undefined,
    )
    await load(page)
    const request = page.waitForRequest('**/Hammad_model.glb')
    await page.mouse.wheel(0, 200)
    await request
    await expect(page.locator('.stage')).toHaveCount(0, { timeout: 16000 })
    await expect(page.locator('.loader')).toHaveCount(0)
    await expect(page.locator('#hero .still')).toBeVisible()
    await page.locator('.hero-links a[href="#projects"]').click()
    await expect(page.locator('#projects')).toBeInViewport()
  })
}

test('medical gallery opens each architecture and links to its source and live app', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 680 })
  await load(page)
  const section = page.locator('#projects')
  await section.locator('.filters').getByText('Medical AI').click()
  const cards = section.locator('article.project')
  await expect(cards).toHaveCount(3)
  for (const [i, project] of projects.filter((p) => p.category === 'medical').entries()) {
    const card = cards.nth(i)
    for (const link of project.links) {
      await expect(card.getByRole('link', { name: link.aria })).toHaveAttribute('href', link.href)
    }
    await card.getByRole('button', { name: 'Architecture' }).click()
    await expect(page.locator('.project-modal')).toHaveAccessibleName(project.title)
    await expect(page.locator('#project-flow')).toBeInViewport()
    await page.keyboard.press('Escape')
  }
})
