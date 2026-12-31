import { test, expect, pages, openPlayground } from './helpers.js'

// Крестик PageCard стоит снаружи карточки на любой ширине окна: вёрстка
// содержимого от него не зависит. Карточка сужается сама и оставляет под
// него по 48px с обеих сторон.
const widths = [375, 1024, 1280, 1440, 1535, 1536, 1920]
const cards = {
    xl: (page) => page.locator('#page-card .page-card-demo').first(),
    '7xl': (page) => page.locator('[data-demo="notification-in-card"]'),
}

for (const file of pages) {
    test.describe(`PageCard, ${file}`, () => {
        for (const [name, card] of Object.entries(cards)) {
            test(`карточка ${name}: крестик снаружи и помещается в окно`, async ({ page }) => {
                await openPlayground(page, file)

                for (const width of widths) {
                    await page.setViewportSize({ width, height: 800 })
                    const cardBox = await card(page).boundingBox()
                    const crossBox = await card(page).getByRole('button', { name: 'Назад' }).boundingBox()
                    const parentBox = await card(page).locator('..').boundingBox()

                    expect(crossBox.x - (cardBox.x + cardBox.width), `зазор при ${width}px`).toBeCloseTo(16, 0)
                    expect(crossBox.x + crossBox.width, `правый край крестика при ${width}px`)
                        .toBeLessThanOrEqual(parentBox.x + parentBox.width + 0.5)
                    expect(cardBox.x - parentBox.x, `карточка по центру при ${width}px`)
                        .toBeCloseTo(parentBox.x + parentBox.width - cardBox.x - cardBox.width, 0)
                }
            })
        }
    })
}
