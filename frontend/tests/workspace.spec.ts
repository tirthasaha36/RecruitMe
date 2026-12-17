import { test, expect, type Page } from '@playwright/test'
import { sample } from '../src/sample'

const file = {
  name: 'Example.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('Built React dashboards.'),
}
const nav = (page: Page, name: string) =>
  page.locator('nav').getByRole('button', { name, exact: true }).click()
test.beforeEach(async ({ page }) => {
  await page.route('https://fonts.**', (r) => r.abort())
  await page.route('**/api/**', (r) => {
    const path = new URL(r.request().url()).pathname
    if (path === '/api/roles') return r.fulfill({ json: { roles: { 'Frontend Engineer': ['React'] } } })
    if (path === '/api/analyze')
      return r.fulfill({
        json: { ...sample, resume_text: file.buffer.toString() },
        headers: { 'X-Resume-Session': 'example' },
      })
    if (path === '/api/improved-resume')
      return r.fulfill({ json: { improved_resume: 'Developed React dashboards.' } })
    return r.abort()
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('h1')).toBeVisible()
})
test('saved scan, edit approval, same-criteria rescan and deletion', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /See how your/ })).toBeVisible()
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByText('Evidence by criterion')).toBeVisible()
  await nav(page, 'Resume editor')
  await page.getByText('Suggest rewrite').click()
  await page.getByText('Accept', { exact: true }).click()
  await page.getByText('Apply accepted edits').click()
  await page.getByText('Save draft').click()
  await page.reload()
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByText(file.name, { exact: true })).toBeVisible()
  await nav(page, 'Resume editor')
  await expect(page.locator('textarea:not([readonly])')).toHaveValue('Developed React dashboards.')
  await nav(page, 'ATS scanner')
  await page.getByText('Rescan draft with the same criteria').click()
  await expect(page.getByText(/Previous matching scan/)).toBeVisible()
  await nav(page, 'Dashboard')
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByLabel('Delete Example-draft.txt').click()
  await expect(page.getByLabel('Delete Example-draft.txt')).toHaveCount(0)
})
test('mobile navigation, theme and application progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await page.getByLabel('Switch theme').click()
  await page.getByLabel('Open workspace').selectOption('jobs')
  await page.getByText('Add application').click()
  await page.getByLabel('Company').fill('Orchard')
  await page.getByLabel('Position').fill('Designer')
  await page.getByText('Save application').click()
  await page.getByLabel('Stage for Orchard').selectOption('Interview')
  await page.reload()
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await page.getByLabel('Open workspace').selectOption('jobs')
  await expect(page.getByLabel('Stage for Orchard')).toHaveValue('Interview')
  await expect(page.locator('.workspace')).toHaveClass(/light/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
test('manual review notes survive reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await nav(page, 'Recruiter')
  await page.locator('input[type=file]').setInputFiles([file, { ...file, name: 'Other.txt' }])
  await expect(page.getByText('2 saved.')).toBeVisible()
  await page.getByLabel('Reviewer notes').first().fill('Ask about testing')
  await page.reload()
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await nav(page, 'Recruiter')
  await page.getByRole('checkbox').first().check()
  await expect(page.getByLabel('Reviewer notes')).toHaveValue('Ask about testing')
})

test('landing page sample and workspace round trip', async ({ page }) => {
  await page.getByText('Explore sample report').click()
  await expect(page.getByText('Sample report', { exact: true })).toBeInViewport()
  await page.getByRole('button', { name: 'Dashboard', exact: true }).click()
  await expect(page.getByText('Resume library')).toBeVisible()
  await nav(page, 'New scan')
  await expect(page.locator('.mast')).toBeVisible()
  await expect(page.locator('.rail')).toHaveCount(0)
})
