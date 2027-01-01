// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h } from 'vue'
import ConfirmationModal from '../src/components/ConfirmationModal.vue'
import { colorClass } from '../src/colors.js'

enableAutoUnmount(afterEach)

// useId() уникален в пределах одного приложения. Два отдельных mount() — это
// два приложения, и разные id у них ничего бы не доказали: обе модалки
// должны жить внутри одного родителя, как две модалки на одной странице.
const TwoModals = {
    render() {
        return h('div', [
            h(ConfirmationModal, { isOpen: true, confirmationHeading: 'Первая', actionButtonText: 'Да' }),
            h(ConfirmationModal, { isOpen: true, confirmationHeading: 'Вторая', actionButtonText: 'Да' }),
        ])
    },
}

describe('ConfirmationModal', () => {
    it('даёт каждой модалке на странице свой id заголовка', () => {
        const wrapper = mount(TwoModals)

        const dialogs = wrapper.findAll('[role="dialog"]')
        expect(dialogs).toHaveLength(2)

        const pairs = dialogs.map((dialog) => ({
            labelledBy: dialog.attributes('aria-labelledby'),
            headingId: dialog.get('h3').attributes('id'),
        }))

        for (const pair of pairs) {
            expect(pair.labelledBy).toBeTruthy()
            expect(pair.labelledBy).toBe(pair.headingId)
        }
        expect(pairs[0].headingId).not.toBe(pairs[1].headingId)
    })

    // Панель Modal не обрезает содержимое, поэтому квадратные фоны блоков
    // закрыли бы её скругление: внешние углы скругляют сами блоки, тем же
    // радиусом, что у панели.
    it('скругляет внешние углы блоков как у панели', () => {
        const wrapper = mount(ConfirmationModal, { props: { isOpen: true, actionButtonText: 'Да' } })

        const panel = wrapper.get('[role="dialog"]')
        const blocks = panel.element.children
        expect(panel.classes()).toContain('bb:rounded-lg')
        expect(blocks).toHaveLength(2)
        expect(blocks[0].classList).toContain('bb:rounded-t-lg')
        expect(blocks[1].classList).toContain('bb:rounded-b-lg')
    })
})

describe('ConfirmationModal: кнопки', () => {
    let warn
    let error

    beforeEach(() => {
        warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        error = vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        try {
            expect(warn).not.toHaveBeenCalled()
            expect(error).not.toHaveBeenCalled()
        } finally {
            warn.mockRestore()
            error.mockRestore()
        }
    })

    function buttonByText(wrapper, text) {
        return wrapper.findAll('button').find((button) => button.text() === text)
    }

    it.each([
        ['dangerous', 'red-solid'],
        ['warning', 'yellow-solid'],
    ])('кнопка действия при type=%s — %s', (type, color) => {
        const wrapper = mount(ConfirmationModal, { props: { isOpen: true, type, actionButtonText: 'Да' } })

        const classes = buttonByText(wrapper, 'Да').classes()
        for (const token of colorClass(color, 'button').split(/\s+/)) {
            expect(classes).toContain(token)
        }
        if (type === 'warning') {
            expect(classes).toContain('bb:text-yellow-950')
        }
    })

    it('отмена — кнопка без цвета с data-dialog-focus', () => {
        const wrapper = mount(ConfirmationModal, { props: { isOpen: true, actionButtonText: 'Да' } })

        const cancel = buttonByText(wrapper, 'Отмена')
        expect(cancel.classes()).toEqual(
            expect.arrayContaining(['bb:bg-white', 'bb:border-gray-300', 'bb:text-gray-700']),
        )
        expect(cancel.attributes()).toHaveProperty('data-dialog-focus')
    })

    it('клики по кнопкам дают по одному событию без предупреждений', async () => {
        const wrapper = mount(ConfirmationModal, { props: { isOpen: true, actionButtonText: 'Да' } })

        await buttonByText(wrapper, 'Да').trigger('click')
        expect(wrapper.emitted('actionConfirmed')).toHaveLength(1)
        expect(wrapper.emitted('actionCanceled')).toBeUndefined()

        await buttonByText(wrapper, 'Отмена').trigger('click')
        expect(wrapper.emitted('actionCanceled')).toHaveLength(1)
        expect(wrapper.emitted('actionConfirmed')).toHaveLength(1)
    })
})

// Фокус модалка захватывает в следующем кадре: кадр наступает после всего
// клика, который её открыл. Кадры happy-dom идут в порядке запроса, поэтому
// кадр теста наступает после кадра модалки.
function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(resolve))
}

function pressEscape() {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
}

describe('ConfirmationModal: фокус', () => {
    // Кнопка страницы, с которой открывают модалку: перед открытием фокус
    // на ней.
    let opener

    beforeEach(() => {
        opener = document.createElement('button')
        opener.textContent = 'Открыть'
        document.body.append(opener)
        opener.focus()
    })

    afterEach(() => {
        opener.remove()
    })

    function mountModal(isOpen, onActionCanceled = () => {}) {
        return mount(ConfirmationModal, {
            props: { isOpen, actionButtonText: 'Удалить', onActionCanceled },
            attachTo: document.body,
        })
    }

    function cancelButton(wrapper) {
        return wrapper.findAll('button').find((button) => button.text() === 'Отмена').element
    }

    it('открыта: до кадра фокус не тронут, после — на кнопке отмены', async () => {
        const wrapper = mountModal(false)
        await wrapper.setProps({ isOpen: true })

        expect(document.activeElement).toBe(opener)
        await nextFrame()
        expect(document.activeElement).toBe(cancelButton(wrapper))
    })

    it('смонтирована открытой: после кадра фокус на кнопке отмены', async () => {
        const wrapper = mountModal(true)
        await nextFrame()

        expect(document.activeElement).toBe(cancelButton(wrapper))
    })

    it('закрыта до кадра: фокус не тронут, Escape событий не даёт', async () => {
        const onActionCanceled = vi.fn()
        const wrapper = mountModal(false, onActionCanceled)
        await wrapper.setProps({ isOpen: true })
        await wrapper.setProps({ isOpen: false })
        await nextFrame()

        expect(document.activeElement).toBe(opener)
        pressEscape()
        expect(onActionCanceled).not.toHaveBeenCalled()
    })

    it('закрыта и открыта снова до кадра: один держатель фокуса', async () => {
        const onActionCanceled = vi.fn()
        const wrapper = mountModal(false, onActionCanceled)
        await wrapper.setProps({ isOpen: true })
        await wrapper.setProps({ isOpen: false })
        await wrapper.setProps({ isOpen: true })
        await nextFrame()

        expect(document.activeElement).toBe(cancelButton(wrapper))
        pressEscape()
        expect(onActionCanceled).toHaveBeenCalledTimes(1)
    })

    // Так открывает модалку пункт меню: меню закрывается позже в том же
    // клике, и браузер возвращает фокус на кнопку меню. Сохранить нужно её,
    // а не пункт, на котором фокус был при рендере.
    it('сохраняет фокус, каким он стал к концу клика', async () => {
        const menuButton = document.createElement('button')
        menuButton.textContent = 'Меню'
        document.body.append(menuButton)

        try {
            const wrapper = mountModal(false)
            await wrapper.setProps({ isOpen: true })
            menuButton.focus()
            await nextFrame()
            expect(document.activeElement).toBe(cancelButton(wrapper))
            await wrapper.setProps({ isOpen: false })

            expect(document.activeElement).toBe(menuButton)
        } finally {
            menuButton.remove()
        }
    })

    it('Escape: в закрытой — ни одного actionCanceled, в открытой — одно', async () => {
        const onActionCanceled = vi.fn()
        const wrapper = mountModal(false, onActionCanceled)
        await nextFrame()
        pressEscape()
        expect(onActionCanceled).not.toHaveBeenCalled()

        await wrapper.setProps({ isOpen: true })
        await nextFrame()
        pressEscape()
        expect(onActionCanceled).toHaveBeenCalledTimes(1)
    })

    it('после закрытия фокус на кнопке, которая была в фокусе до открытия', async () => {
        const wrapper = mountModal(false)
        await wrapper.setProps({ isOpen: true })
        await nextFrame()
        expect(document.activeElement).toBe(cancelButton(wrapper))
        await wrapper.setProps({ isOpen: false })

        expect(document.activeElement).toBe(opener)
    })

    // Так открывает модалку клик мышью в Safari: фокус на кнопку не ставится.
    // Закрытая панель видна ещё 200 мс, и Enter не должен нажать её кнопку.
    it('возвращать некуда: после закрытия фокус не в модалке', async () => {
        opener.blur()
        const wrapper = mountModal(false)
        await wrapper.setProps({ isOpen: true })
        await nextFrame()
        wrapper.findAll('button').find((button) => button.text() === 'Удалить').element.focus()
        await wrapper.setProps({ isOpen: false })

        expect(wrapper.get('[role="dialog"]').element.contains(document.activeElement)).toBe(false)
    })

    it('размонтирована открытой: Escape событий не даёт, фокус на прежней кнопке', async () => {
        const onActionCanceled = vi.fn()
        const wrapper = mountModal(true, onActionCanceled)
        await nextFrame()
        expect(document.activeElement).toBe(cancelButton(wrapper))
        wrapper.unmount()

        pressEscape()
        expect(onActionCanceled).not.toHaveBeenCalled()
        expect(document.activeElement).toBe(opener)
    })

    // Уход со страницы сразу после открытия: кадр не наступил, модалки уже
    // нет. Кадр без отмены упал бы на панели, которой больше нет.
    it('размонтирована до кадра: фокус не тронут, Escape событий не даёт', async () => {
        const onActionCanceled = vi.fn()
        const wrapper = mountModal(true, onActionCanceled)
        wrapper.unmount()
        await nextFrame()

        expect(document.activeElement).toBe(opener)
        pressEscape()
        expect(onActionCanceled).not.toHaveBeenCalled()
    })

    // Подтверждение удалило строку вместе с кнопкой, с которой открыли модалку.
    it('кнопки, с которой открыли, уже нет: закрытие без ошибок, фокус не на ней', async () => {
        const errors = []
        const wrapper = mount(ConfirmationModal, {
            props: { isOpen: false, actionButtonText: 'Удалить' },
            attachTo: document.body,
            global: { config: { errorHandler: (error) => errors.push(error) } },
        })
        await wrapper.setProps({ isOpen: true })
        await nextFrame()
        opener.remove()
        await wrapper.setProps({ isOpen: false })

        expect(errors).toEqual([])
        expect(document.activeElement).not.toBe(opener)
    })
})

describe('ConfirmationModal: галочка и слот', () => {
    function mountWithHandlers(props, slots) {
        const warnings = []
        const wrapper = mount(ConfirmationModal, {
            props: { isOpen: true, actionButtonText: 'Да', ...props },
            slots,
            attachTo: document.body,
            global: { config: { warnHandler: (message) => warnings.push(message) } },
        })
        return { wrapper, warnings }
    }

    function button(wrapper, text) {
        return wrapper.findAll('button').find((item) => item.text() === text)
    }

    function pressTab() {
        document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }))
    }

    it.each([[undefined], ['']])('без галочки (agreementText %s): чекбокса нет, действие доступно', async (agreementText) => {
        const { wrapper, warnings } = mountWithHandlers({ agreementText })

        expect(wrapper.find('input[type="checkbox"]').exists()).toBe(false)
        expect(button(wrapper, 'Да').element.disabled).toBe(false)
        await button(wrapper, 'Да').trigger('click')
        expect(wrapper.emitted('actionConfirmed')).toHaveLength(1)
        expect(warnings).toEqual([])
    })

    it('с agreementText: галочка снята, действие выключено до отметки', async () => {
        const { wrapper, warnings } = mountWithHandlers({ agreementText: 'Подтверждаю' })
        const checkbox = wrapper.find('input[type="checkbox"]')

        expect(wrapper.find('label').text()).toContain('Подтверждаю')
        expect(checkbox.element.checked).toBe(false)
        expect(checkbox.attributes()).toHaveProperty('data-dialog-agreement')
        expect(button(wrapper, 'Да').element.disabled).toBe(true)
        await button(wrapper, 'Да').trigger('click')
        expect(wrapper.emitted('actionConfirmed')).toBeUndefined()

        await checkbox.setValue(true)
        expect(button(wrapper, 'Да').element.disabled).toBe(false)
        await button(wrapper, 'Да').trigger('click')
        expect(wrapper.emitted('actionConfirmed')).toHaveLength(1)
        expect(warnings).toEqual([])
    })

    it('клик по подписи отмечает галочку', async () => {
        const { wrapper } = mountWithHandlers({ agreementText: 'Подтверждаю' })

        await wrapper.find('label').trigger('click')

        expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(true)
        expect(button(wrapper, 'Да').element.disabled).toBe(false)
    })

    it('закрыть и открыть снова — галочка снята', async () => {
        const { wrapper } = mountWithHandlers({ agreementText: 'Подтверждаю' })
        await wrapper.find('input[type="checkbox"]').setValue(true)

        await wrapper.setProps({ isOpen: false })
        await wrapper.setProps({ isOpen: true })

        expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(false)
        expect(button(wrapper, 'Да').element.disabled).toBe(true)
    })

    it('смонтирована открытой — галочка снята', () => {
        const { wrapper } = mountWithHandlers({ agreementText: 'Подтверждаю' })

        expect(wrapper.find('input[type="checkbox"]').element.checked).toBe(false)
        expect(button(wrapper, 'Да').element.disabled).toBe(true)
    })

    it('отмена и Escape при снятой галочке дают actionCanceled', async () => {
        const { wrapper } = mountWithHandlers({ agreementText: 'Подтверждаю' })
        await nextFrame()

        await button(wrapper, 'Отмена').trigger('click')
        pressEscape()

        expect(wrapper.emitted('actionCanceled')).toHaveLength(2)
    })

    it('слот заменяет абзац текста', () => {
        const { wrapper } = mountWithHandlers(
            { confirmationText: 'Текст' },
            { default: '<p>Абзац</p><ul><li><b>Пункт</b></li></ul>' },
        )
        const body = wrapper.find('ul').element.parentElement

        expect(body.className).toBe('bb:mt-2 bb:text-sm bb:text-gray-500')
        expect(wrapper.find('ul > li > b').text()).toBe('Пункт')
        expect(wrapper.text()).not.toContain('Текст')

        const { wrapper: plain } = mountWithHandlers({ confirmationText: 'Текст' })
        expect(plain.find('p').text()).toBe('Текст')
    })

    it('фокус: отмена → галочка → отмена, после отметки галочка → действие', async () => {
        const { wrapper } = mountWithHandlers({ agreementText: 'Подтверждаю' })
        const checkbox = wrapper.find('input[type="checkbox"]')
        await nextFrame()

        expect(document.activeElement).toBe(button(wrapper, 'Отмена').element)
        pressTab()
        expect(document.activeElement).toBe(checkbox.element)
        pressTab()
        expect(document.activeElement).toBe(button(wrapper, 'Отмена').element)

        await checkbox.setValue(true)
        checkbox.element.focus()
        pressTab()
        expect(document.activeElement).toBe(button(wrapper, 'Да').element)
    })

    it('inert-поле в слоте не мешает дойти до галочки', async () => {
        const { wrapper } = mountWithHandlers(
            { agreementText: 'Подтверждаю' },
            { default: '<div inert><input></div>' },
        )
        await nextFrame()

        pressTab()

        expect(document.activeElement).toBe(wrapper.find('input[data-dialog-agreement]').element)
    })
})

// Страница часто собирает текст из выбранной записи и сбрасывает её вместе
// с isOpen, а панель гаснет ещё 200 мс: сброшенный текст мелькнул бы в ней.
describe('ConfirmationModal: вид закрывающейся модалки', () => {
    const opened = {
        isOpen: true,
        type: 'dangerous',
        confirmationHeading: 'Удаление группы',
        confirmationText: 'Удалятся группа «Автокредит» и её 5 ордеров.',
        actionButtonText: 'Удалить',
        cancelButtonText: 'Не удалять',
        agreementText: 'Подтверждаю',
    }
    const closed = {
        isOpen: false,
        type: 'warning',
        confirmationHeading: '',
        confirmationText: '',
        actionButtonText: '',
        cancelButtonText: null,
        agreementText: null,
    }

    it('закрываясь, показывает то же, что показывала открытой', async () => {
        const wrapper = mount(ConfirmationModal, { props: opened })
        const panel = wrapper.get('[role="dialog"]')
        const before = panel.element.innerHTML

        await wrapper.setProps(closed)

        expect(panel.element.innerHTML).toBe(before)
    })

    it('закрываясь, не меняет язык кнопки отмены', async () => {
        const wrapper = mount(ConfirmationModal, { props: { isOpen: true, actionButtonText: 'Delete', lang: 'en' } })
        await wrapper.setProps({ isOpen: false, lang: 'ru' })
        expect(wrapper.text()).toContain('Cancel')

        await wrapper.setProps({ isOpen: true })
        expect(wrapper.text()).toContain('Отмена')
    })

    it('смонтированная закрытой показывает то, с чем её открыли', async () => {
        const wrapper = mount(ConfirmationModal, { props: closed })
        await wrapper.setProps({ confirmationText: opened.confirmationText })
        await wrapper.setProps({ isOpen: true })

        expect(wrapper.text()).toContain('Автокредит')
    })

    it('открытая снова показывает новые значения', async () => {
        const wrapper = mount(ConfirmationModal, { props: opened })
        await wrapper.setProps(closed)
        await wrapper.setProps({ ...opened, confirmationText: 'Удалятся группа «Ипотека» и её 1 ордер.' })

        expect(wrapper.text()).toContain('Ипотека')
        expect(wrapper.text()).not.toContain('Автокредит')
    })

    it('открытая показывает изменение сразу', async () => {
        const wrapper = mount(ConfirmationModal, { props: opened })
        await wrapper.setProps({ confirmationText: 'Удалятся группа «Автокредит» и её 6 ордеров.' })

        expect(wrapper.text()).toContain('её 6 ордеров')
    })
})
