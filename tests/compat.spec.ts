import { profile } from '../src/data/profile'
import { test, expect } from '@playwright/test'

test('small screens, navigation, keyboard and offline form recovery', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('#hero h1')).toBeVisible()
  await expect(page.locator('.stage')).toHaveCount(0)
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
  for (const width of [1280, 1024, 960, 900, 768, 650, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 224 : 740 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  }
  await page.setViewportSize({ width: 375, height: 740 })
  await page.locator('.menu').focus()
  await page.keyboard.press('Enter')
  for (const id of [
    'hero',
    'achievements',
    'about',
    'projects',
    'education',
    'experience',
    'certificates',
    'skills',
    'tech-stack',
    'contact',
  ]) {
    await expect(page.locator('.menu-panel a[href="#' + id + '"]')).toBeVisible()
  }
  await page.locator('.menu-panel a[href="#tech-stack"]').click()
  await expect(page.locator('#tech-stack')).toBeInViewport()
  await page.locator('.stack-key').first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.stack-key').nth(1)).toHaveAttribute('aria-pressed', 'true')
  await page.route('https://formspree.io/**', (route) => route.abort())
  await page.locator('input[autocomplete="name"]').fill('Test')
  await page.locator('input[type="email"]').fill('sample@example.org')
  await page.locator('form input[name="subject"]').fill('Subject')
  await page.locator('textarea').fill('Please keep my message')
  await page.locator('.send').click()
  await expect(page.locator('form [role="status"]')).toHaveText(profile.form.failure)
  await expect(page.locator('textarea')).toHaveValue('Please keep my message')
  await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible()
})

for (const failure of ['disabled', 'blocked']) {
  test('contact and résumé when JavaScript is ' + failure, async ({ browser }) => {
    const page = await browser.newPage({ javaScriptEnabled: failure !== 'disabled' })
    if (failure === 'blocked') await page.route('**/*.js', (route) => route.abort())
    await page.goto('./')
    const main = page.locator('.fallback')
    await expect(main).toContainText('Software Engineering Student')
    await expect(main.locator('h1')).toContainText('Muhammad Hammad Asher')
    await expect(main.locator('a[download],a[href$=".pdf"]')).toBeVisible()
    await expect(main.locator('a[href^="mailto:"]')).toBeVisible()
    await page.close()
  })
}
