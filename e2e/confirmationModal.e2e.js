import { test, expect, pages, openPlayground } from './helpers.js'

// Корень модалки занимает всё окно и виден, даже когда она закрыта. Внешний
// отступ сжал бы его, содержимое высотой в окно перестало бы помещаться,
// и у страницы появилась бы лишняя полоса прокрутки. Правило — то, которым
// Tailwind 4 раздаёт отступы детям space-y-4.
const spaceY = '@layer utilities { :where(section > :not(:last-child)) { margin-block-end: 16px } }'

for (const file of pages) {
    test.describe(`ConfirmationModal, ${file}`, () => {
        test('закрытая модалка в контейнере с отступами не прокручивается', async ({ page }) => {
            await openPlayground(page, file)
            await page.addStyleTag({ content: spaceY })

            const section = page.locator('section', { has: page.locator('h2', { hasText: 'ConfirmationModal' }) })
            const roots = section.locator('> .bb-dashboard-ui', { has: page.locator('[role="dialog"]') })
            await expect(section.locator('> .demo-row')).toHaveCSS('margin-bottom', '16px')
            expect(await roots.count()).toBeGreaterThan(1)

            for (const root of await roots.all()) {
                expect(await root.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0)
            }
        })
    })
}
