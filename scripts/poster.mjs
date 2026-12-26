import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const server = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 0 },
  optimizeDeps: { entries: ['scripts/render-pose.mjs'] },
})
const browser = await chromium.launch({
  args: ['--enable-unsafe-swiftshader'],
  executablePath: process.env.CHROMIUM_PATH,
})
try {
  await server.listen()
  const page = await browser.newPage()
  await page.route('**/blank.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Pose</title>' }),
  )
  await page.goto(new URL('blank.html', server.resolvedUrls.local[0]).href)
  const data = await page.evaluate(async () => (await import('/scripts/render-pose.mjs')).renderPose())
  assert.ok(data.startsWith('data:image/webp;base64,'))
  await writeFile('src/freefall.webp', Buffer.from(data.split(',')[1], 'base64'))
} finally {
  await browser.close()
  await server.close()
}
