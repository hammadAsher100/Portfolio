import { test, expect } from '@playwright/test'
import { projects } from '../src/data/projects'

test('medical labs, transitions and stack routes at 320px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('./#project/medimind')
  const modal = page.locator('.project-modal')
  const lab = modal.locator('.experiment')
  const next = modal.getByRole('button', { name: 'Next project' })
  for (const project of projects) {
    await expect(modal.locator('.project-intro')).toHaveAttribute('data-scene', project.id)
    await expect(modal.locator('.project-intro')).toHaveCSS('visibility', 'hidden')
    if (project.id === 'medimind') {
      const image = lab.locator('canvas').first()
      const before = await image.evaluate((el) => (el as HTMLCanvasElement).toDataURL())
      await lab.getByText('X-ray 02').click()
      await expect
        .poll(() => image.evaluate((el) => (el as HTMLCanvasElement).toDataURL()))
        .not.toBe(before)
      await lab.getByRole('button', { name: 'Edges' }).click()
      await expect(lab.locator('.kernel')).toContainText('Laplacian')
    } else if (project.id === 'alzheimer') {
      await lab.getByRole('slider', { name: 'MRI slice' }).press('End')
      await expect(lab.locator('.sim-scores')).toContainText('41%')
      await lab.getByRole('button', { name: 'Model A' }).click()
      await expect(lab.locator('.sim-scores')).toContainText('39%')
      await expect(lab.locator('.comparison')).toContainText('82.48%')
    } else if (project.id === 'kidney') {
      await lab.getByRole('slider', { name: /CT slice/ }).press('End')
      await expect(lab).toContainText('CT slice 9')
    }
    expect(await modal.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true)
    await next.click()
  }
  await page.keyboard.press('Escape')
  await page.locator('.stack-key').nth(1).click()
  await page.getByRole('button', { name: 'TensorFlow', exact: true }).click()
  await expect(page.locator('.linked-work')).toContainText('MediMind')
  await page.locator('.linked-work button').first().click()
  await expect(modal).toBeVisible()
})

test('terminal effects are reversible and stats are reachable without motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await page.keyboard.press('Control+k')
  await page.getByRole('button', { name: 'Terminal', exact: true }).click()
  const prompt = page.locator('.terminal input')
  async function run(command: string) {
    await prompt.fill(command)
    await prompt.press('Enter')
  }
  await run('explore')
  await expect(page.locator('.terminal [role=status]')).toContainText('wireframe')
  await run('matrix')
  await expect(page.locator('#digital-rain span').first()).toHaveCSS('animation-name', 'none')
  await run('wireframe')
  await run('konami')
  await expect(page.locator('html')).toHaveClass(/bioluminescent/)
  await expect(page.locator('#projects .view-switch')).toHaveAttribute('aria-checked', 'true')
  await run('blackhole')
  await expect(page.locator('.terminal [role=status]')).toContainText('motion')
  await run('reset')
  await expect(page.locator('#digital-rain')).toHaveCount(0)
  await expect(page.locator('html')).not.toHaveClass(/bioluminescent/)
  await expect(page.locator('#projects .view-switch')).toHaveAttribute('aria-checked', 'false')
  await run('github')
  await expect(page.locator('#github-activity')).toBeInViewport()
})
