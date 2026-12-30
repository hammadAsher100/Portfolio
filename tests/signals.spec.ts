import { expect, test } from '@playwright/test'

test('sonar projects, disassembly and fault recovery stay accessible at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./#projects')
  const ping = page.getByRole('button', { name: 'Ping sonar' })
  await ping.press('Enter')
  await expect(page.locator('.sonar-strip')).toHaveAttribute('data-scanning', 'true')
  const circuits = page.locator('.circuit-city button')
  await expect(circuits).toHaveCount(8)
  await circuits.first().press('Enter')
  const modal = page.locator('.project-modal')
  const stages = modal.locator('.system-steps button')
  for (const [i, fault] of [
    '503',
    null,
    null,
    'negative',
    'Release held',
    'Conflict',
    'Invalid value',
    null,
  ].entries()) {
    if (i > 0) await modal.getByRole('button', { name: 'Next project' }).click()
    const disassemble = modal.getByRole('button', { name: 'Disassemble' })
    const count = await stages.count()
    expect(count).toBeGreaterThan(3)
    await disassemble.press('Enter')
    await expect(modal.locator('.glass-plate')).toHaveCount(count)
    await expect(stages.last()).toBeVisible()
    await stages.last().press('Enter')
    await expect(stages.last()).toHaveAttribute('aria-pressed', 'true')
    await modal.getByRole('button', { name: 'Reassemble' }).press('Enter')
    await expect(stages.last()).toHaveAttribute('aria-pressed', 'true')
    const trigger = modal.getByRole('button', { name: 'Test a failure' })
    if (fault) {
      await trigger.press('Enter')
      const action = modal.locator('.failure-lab button')
      await action.press('Enter')
      await expect(modal.locator('.failure-lab p')).toContainText(fault)
      await action.press('Enter')
      await expect(modal.locator('.failure-lab p')).toContainText('Recovered')
      await action.press('Enter')
      await expect(modal.locator('.failure-lab p')).toContainText('Ready')
    } else await expect(trigger).toHaveCount(0)
    expect(await modal.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
  }
  await page.keyboard.press('Escape')
  await page.locator('.abyss-call').click()
  await expect(page.locator('.leviathan')).toBeVisible()
  await page.locator('.abyss-call').press('Space')
  await expect(page.locator('.leviathan')).toHaveCount(0)
  await page.getByRole('button', { name: 'Step through year' }).click()
  const slider = page.locator('.night-sky input')
  await expect(slider).toHaveValue('0')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('1')
  await page.getByRole('button', { name: 'Show full year' }).click()
  await expect(slider).toHaveValue('364')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})

test('city replay without WebGL pauses on scrub and stops off screen', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(window, 'WebGL2RenderingContext'))
  await page.goto('./#about')
  const slider = page.locator('.night-sky input')
  const replay = page.locator('.replay-bar button').first()
  await expect(replay).toHaveText('Replay my year')
  await replay.click()
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(360)
  await expect(replay).toHaveText('Pause replay')
  await replay.click()
  const day = Number(await slider.inputValue())
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue(String(day + 1))
  await expect(replay).toHaveText('Resume replay')
  await replay.click()
  await slider.press('End')
  await expect(slider).toHaveValue('364')
  await expect(replay).toHaveText('Replay my year')
  await replay.click()
  await page.locator('#contact').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await expect(replay).toHaveText('Resume replay')
})
