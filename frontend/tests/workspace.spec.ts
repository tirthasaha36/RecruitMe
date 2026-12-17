import { test, expect, type Page } from '@playwright/test'
import { sample } from './sample'

const file = {
  name: 'Example.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('Built React dashboards.'),
}
const nav = (page: Page, name: string) =>
  page.locator('nav').getByRole('button', { name, exact: true }).click()
async function more(page: Page, name: string) {
  await page.getByRole('button', { name: 'More', exact: true }).click()
  await page
    .getByRole('group', { name: 'More tools' })
    .getByRole('button', { name, exact: true })
    .click()
  await expect(page.getByRole('button', { name: 'More', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
}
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
  await expect(page.locator('input[type=file]')).toBeEnabled()
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByLabel('Active resume')).toContainText(file.name)
  await expect(page.getByText('Evidence by criterion')).toBeVisible()
  await nav(page, 'Rewriter')
  await page.getByText('Suggest rewrite').click()
  await page.getByText('Accept', { exact: true }).click()
  await page.getByText('Apply accepted edits').click()
  await page.getByText('Save draft').click()
  await page.reload()
  await more(page, 'Resume library')
  await expect(page.getByText(file.name, { exact: true })).toBeVisible()
  await nav(page, 'Rewriter')
  await expect(page.locator('textarea:not([readonly])')).toHaveValue('Developed React dashboards.')
  await more(page, 'ATS scanner')
  await page.getByText('Rescan draft with the same criteria').click()
  await expect(page.getByText(/Previous matching scan/)).toBeVisible()
  await more(page, 'Resume library')
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByLabel('Delete Example-draft.txt').click()
  await expect(page.getByLabel('Delete Example-draft.txt')).toHaveCount(0)
})
test('mobile navigation, theme and application progress', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
  await more(page, 'Applications')
  await more(page, 'Light mode')
  await page.getByText('Add application').click()
  await page.getByLabel('Company').fill('Orchard')
  await page.getByLabel('Position').fill('Designer')
  await page.getByText('Save application').click()
  await page.getByLabel('Stage for Orchard').selectOption('Interview')
  await page.reload()
  await more(page, 'Applications')
  await expect(page.getByLabel('Stage for Orchard')).toHaveValue('Interview')
  await expect(page.locator('.workspace')).toHaveClass(/light/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
test('manual review notes survive reload', async ({ page }) => {
  await more(page, 'Recruiter')
  await page.locator('input[type=file]').setInputFiles([file, { ...file, name: 'Other.txt' }])
  await expect(page.getByText('2 saved.')).toBeVisible()
  await page.getByLabel('Reviewer notes').first().fill('Ask about testing')
  await page.reload()
  await more(page, 'Recruiter')
  await page.getByRole('checkbox').first().check()
  await expect(page.getByLabel('Reviewer notes')).toHaveValue('Ask about testing')
})

test('homepage explains all tools and opens them without a sample report', async ({ page }) => {
  await expect(page.getByText('Sample report', { exact: true })).toHaveCount(0)
  await expect(page.getByText('Evidence by criterion')).toHaveCount(0)
  await page.getByRole('button', { name: 'Explore features' }).click()
  const tour = page.locator('#features')
  await expect(tour).toBeFocused()
  await expect(tour.getByRole('heading', { level: 2 })).toBeInViewport()
  await expect(tour.getByRole('heading', { level: 3 })).toHaveCount(4)
  await expect(tour.locator('li button')).toHaveCount(10)
  await tour.getByRole('button', { name: 'Resume analysis' }).click()
  await expect(page.getByText('Start with a resume')).toBeVisible()
  await page.getByRole('button', { name: 'Scan a resume' }).click()
  await page.setViewportSize({ width: 375, height: 820 })
  await tour.getByRole('button', { name: 'Application tracker' }).click()
  await expect(page.getByText('Add application')).toBeVisible()
  await more(page, 'New scan')
  await tour.getByRole('button', { name: 'Back to upload' }).click()
  await expect(page.locator('#upload-resume')).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})

test('More opens direct links and closes on Escape and outside click', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'More', exact: true })
  await expect(page.getByText('Dashboard')).toHaveCount(0)
  await trigger.click()
  await expect(page.getByRole('group', { name: 'More tools' }).getByRole('button')).toHaveCount(5)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.click()
  await page.locator('h1').click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await more(page, 'Learning plan')
  await expect(page.getByText('Start with a resume')).toBeVisible()
  await page.getByRole('button', { name: 'RecruitMe home' }).click()
  await expect(page.locator('h1')).toBeVisible()
})

test('each tool opens with a distinct introduction above its controls', async ({ page }) => {
  await expect(page.locator('.studio .intro')).toBeVisible()
  await expect(page.locator('input[type=file]')).toBeEnabled()
  await page.locator('input[type=file]').setInputFiles(file)
  await expect(page.getByLabel('Active resume')).toContainText(file.name)
  const copy = new Set<string>()
  const primary = ['Analysis', 'Resume Q&A', 'Interview', 'Suggestions', 'Rewriter']
  const extra = ['Resume library', 'ATS scanner', 'Applications', 'Learning plan', 'Recruiter']
  for (const name of [...primary, ...extra]) {
    if (primary.includes(name)) await nav(page, name)
    else await more(page, name)
    const intro = page.locator('.tool-intro')
    await expect(intro.getByRole('heading', { level: 1 })).toHaveText(name)
    await expect(intro.locator('p')).toBeInViewport()
    copy.add(await intro.locator('p').innerText())
  }
  expect(copy.size).toBe(primary.length + extra.length)
  await page.setViewportSize({ width: 375, height: 812 })
  await expect(page.locator('.tool-intro p')).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
})
