import {
    test, expect, pages, openPlayground, expectColor, openPanel, openMenuByClick, scrollToTrigger,
} from './helpers.js'

// Раздел Playground «Вторая строка пункта»: одни и те же пункты в фильтре
// с поиском и в поле формы. form — размеры основной и второй строк в px;
// у фильтра размер задаёт страница, поэтому проверяется только разница.
const fields = [
    { name: 'фильтр', label: 'Группа рассылки', form: null },
    { name: 'поле формы', label: 'Группа в форме', form: [14, 12] },
]

const triggerOf = (page, label) => page.locator('.bb-dashboard-ui')
    .filter({ has: page.getByText(label, { exact: true }) })
    .first()
    .locator('button[popovertarget]')

const listItems = (page) => openPanel(page).locator('[class~="bb:divide-y"] > button')
const itemLines = (item) => item.locator(':scope > span:last-child > span')

async function openList(page, label) {
    const trigger = triggerOf(page, label)
    await scrollToTrigger(page, trigger)
    await openMenuByClick(page, trigger)
    // Место и ширину панель получает в кадре анимации после открытия.
    await page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve))
    }))
}

// Прямоугольник текста, а не его span: растянутый span не показал бы сдвига.
const textBox = (locator) => locator.evaluate((element) => {
    const range = document.createRange()
    range.selectNodeContents(element)
    const { left, right } = range.getBoundingClientRect()

    return { left, right }
})

const fontSize = (locator) => locator.evaluate((element) => parseFloat(getComputedStyle(element).fontSize))

const centerY = (locator) => locator.evaluate((element) => {
    const { top, height } = element.getBoundingClientRect()

    return top + height / 2
})

for (const file of pages) {
    for (const field of fields) {
        test.describe(`вторая строка пункта: ${field.name}, ${file}`, () => {
            test.beforeEach(async ({ page }) => {
                await openPlayground(page, file)
                await openList(page, field.label)
            })

            test('высота пунктов без разделителя', async ({ page }) => {
                // clientHeight не считает разделитель: он — нижняя рамка кнопки.
                const heights = () => listItems(page).evaluateAll((items) => items.map((item) => item.clientHeight))

                expect(await heights()).toEqual([56, 36, 56])

                // Пустой name держит место своей строки.
                await itemLines(listItems(page).first()).first().evaluate((line) => { line.textContent = '' })
                expect(await heights()).toEqual([56, 36, 56])
            })

            test('вторая строка серая, меньше и вровень с основной', async ({ page }) => {
                const lines = itemLines(listItems(page).first())
                await expect(lines).toHaveCount(2)
                await expectColor(lines.nth(1), 'color', 'gray-600')

                const sizes = [await fontSize(lines.nth(0)), await fontSize(lines.nth(1))]
                expect(sizes[0] - sizes[1]).toBeCloseTo(2, 2)
                if (field.form !== null) {
                    expect(sizes).toEqual(field.form)
                }

                const [name, secondary] = [await textBox(lines.nth(0)), await textBox(lines.nth(1))]
                expect(secondary.left).toBeCloseTo(name.left, 0)
            })

            test('самая широкая вторая строка помещается', async ({ page }) => {
                const panel = openPanel(page)
                const [scrollWidth, clientWidth] = await panel.evaluate((element) => [element.scrollWidth, element.clientWidth])
                expect(scrollWidth).toBeLessThanOrEqual(clientWidth)

                const text = await textBox(itemLines(listItems(page).first()).nth(1))
                const box = await panel.boundingBox()
                expect(text.right).toBeLessThanOrEqual(box.x + box.width)
            })

            test('доступное имя — обе строки, name первой', async ({ page }) => {
                const item = openPanel(page).getByRole('button', {
                    name: 'Альфа Альфа Дебетовая 1000р, декабрь, 2026', exact: true,
                })
                await expect(item).toHaveCount(1)
            })

            for (const { name, index } of [{ name: 'с двумя строками', index: 0 }, { name: 'с одной строкой', index: 1 }]) {
                test(`галочка напротив основной строки: пункт ${name}`, async ({ page }) => {
                    await listItems(page).nth(index).click()
                    await expect(openPanel(page)).toHaveCount(0)
                    await openList(page, field.label)

                    const item = listItems(page).nth(index)
                    await expect(item.locator('svg')).toBeVisible()
                    const difference = await centerY(item.locator('svg')) - await centerY(itemLines(item).first())
                    expect(Math.abs(difference)).toBeLessThanOrEqual(1)
                })
            }
        })
    }

    test(`ширина списка держится, когда поиск убрал самый широкий пункт, ${file}`, async ({ page }) => {
        await openPlayground(page, file)
        await openList(page, 'Группа рассылки')
        const width = (await openPanel(page).boundingBox()).width

        await openPanel(page).getByRole('textbox').fill('пенси')
        await expect(listItems(page)).toHaveCount(1)

        expect((await openPanel(page).boundingBox()).width).toBeCloseTo(width, 0)
    })
}
