import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => localStorage.clear())
    await page.reload()
})

async function createTask(page, title, description) {
    await page.getByLabel('Titel').fill(title)
    await page.getByLabel('Beskrivning').fill(description)
    await page.getByRole('button', { name: 'Skapa uppgift' }).click()
}

test('Test 1 – skapa uppgift', async ({ page }) => {
    await createTask(page, 'Learn Playwright', 'Skriv E2E-tester')
    const item = page
        .getByRole('listitem')
        .filter({ hasText: 'Learn Playwright' })
    await expect(item).toBeVisible()
    await expect(item).toContainText('Skriv E2E-tester')
})

test('Test 2 – slutför uppgift', async ({ page }) => {
    await createTask(page, 'Klar snart', 'Testa status')
    const item = page.getByRole('listitem').filter({ hasText: 'Klar snart' })
    await expect(item).toContainText('Status: Pågående')
    await item.getByRole('button', { name: 'Markera som slutförd' }).click()
    await expect(item).toContainText('Status: Slutförd')
})

test('Test 3 – ta bort uppgift', async ({ page }) => {
    await createTask(page, 'Ska bort', 'Tas bort')
    const item = page.getByRole('listitem').filter({ hasText: 'Ska bort' })
    await expect(item).toBeVisible()
    await item.getByRole('button', { name: 'Ta bort' }).click()
    await expect(item).toHaveCount(0)
})

test('Test 4 – incident: sparning misslyckas och fel registreras', async ({
    page
}) => {
    const consoleErrors = []
    page.on(
        'console',
        (msg) => msg.type() === 'error' && consoleErrors.push(msg.text())
    )

    await page.getByRole('button', { name: 'Simulera incident' }).click()
    await createTask(page, 'Går inte att spara', 'Incident')

    await expect(page.getByRole('alert')).toContainText('Failed to save task')
    await expect(page.getByRole('listitem')).toHaveCount(0)
    await expect(page.getByTestId('metric-errors')).toHaveText('1')
    await expect(page.getByTestId('log')).toContainText('[ERROR]')
    expect(consoleErrors.some((e) => e.includes('Failed to save task'))).toBe(
        true
    )

    // Återställ till normalt läge
    await page
        .getByRole('button', { name: 'Avsluta incident (återställ)' })
        .click()
    await createTask(page, 'Fungerar igen', 'Efter incident')
    await expect(
        page.getByRole('listitem').filter({ hasText: 'Fungerar igen' })
    ).toBeVisible()
})
