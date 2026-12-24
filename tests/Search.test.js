// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { h } from 'vue'
import Search from '../src/components/Search.vue'

enableAutoUnmount(afterEach)

describe('Search', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('показывает значение, которое родитель задал после монтирования', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск', modelValue: 'евро' } })

        await wrapper.setProps({ modelValue: '' })

        expect(wrapper.get('input').element.value).toBe('')
    })

    it('не возвращает родителю значение, пришедшее от него же', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск', modelValue: 'евро' } })

        await wrapper.setProps({ modelValue: 'доллар' })

        expect(wrapper.get('input').element.value).toBe('доллар')
        expect(wrapper.emitted('update:modelValue')).toBeUndefined()
        expect(wrapper.emitted('changed')).toBeUndefined()
    })

    it('при вводе под v-model родителя шлёт по одному событию без эха', async () => {
        const Parent = {
            data() {
                return { query: '' }
            },
            render() {
                return h(Search, {
                    header: 'Поиск',
                    modelValue: this.query,
                    'onUpdate:modelValue': (value) => (this.query = value),
                })
            },
        }
        const wrapper = mount(Parent)
        const search = wrapper.findComponent(Search)

        await search.get('input').setValue('евро')

        expect(wrapper.vm.query).toBe('евро')
        expect(search.get('input').element.value).toBe('евро')
        expect(search.emitted('update:modelValue')).toEqual([['евро']])
        expect(search.emitted('changed')).toBeUndefined()

        vi.advanceTimersByTime(300)

        expect(search.emitted('update:modelValue')).toEqual([['евро']])
        expect(search.emitted('changed')).toHaveLength(1)
    })

    it('не падает, если родитель передал null', async () => {
        const errors = []
        const wrapper = mount(Search, {
            props: { header: 'Поиск', modelValue: null },
            global: { config: { errorHandler: (error) => errors.push(error) } },
        })

        expect(wrapper.get('input').element.value).toBe('')

        await wrapper.setProps({ modelValue: 'евро' })
        await wrapper.setProps({ modelValue: null })

        expect(errors).toEqual([])
        expect(wrapper.get('input').element.value).toBe('')
    })
})

describe('Search: пауза перед changed', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('быстрый набор: значение — на каждый ввод, changed — один, через 300 мс после последнего', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск' } })
        const input = wrapper.get('input')

        await input.setValue('е')
        vi.advanceTimersByTime(200)
        await input.setValue('ев')
        vi.advanceTimersByTime(200)
        await input.setValue('евр')

        expect(wrapper.emitted('update:modelValue')).toEqual([['е'], ['ев'], ['евр']])

        vi.advanceTimersByTime(299)
        expect(wrapper.emitted('changed')).toBeUndefined()

        vi.advanceTimersByTime(1)
        expect(wrapper.emitted('changed')).toHaveLength(1)

        vi.advanceTimersByTime(300)
        expect(wrapper.emitted('changed')).toHaveLength(1)
    })

    it('клик по ластику снимает ожидающий changed до конца анимации', async () => {
        const events = []
        const wrapper = mount(Search, {
            props: {
                header: 'Поиск',
                'onUpdate:modelValue': (value) => events.push(['update:modelValue', value]),
                onChanged: () => events.push(['changed']),
            },
            attachTo: document.body,
        })
        await wrapper.get('input').setValue('евро')
        vi.advanceTimersByTime(220)

        const eraser = wrapper.get('button')
        await eraser.trigger('click')
        vi.advanceTimersByTime(80)
        expect(events).toEqual([['update:modelValue', 'евро']])

        eraser.element.getAnimations().forEach((animation) => animation.finish())
        await vi.advanceTimersByTimeAsync(300)
        expect(events).toEqual([['update:modelValue', 'евро'], ['update:modelValue', ''], ['changed']])
    })

    it('другое значение от родителя снимает ожидающий changed', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск' } })

        await wrapper.get('input').setValue('евро')
        await wrapper.setProps({ modelValue: 'доллар' })
        vi.advanceTimersByTime(300)

        expect(wrapper.get('input').element.value).toBe('доллар')
        expect(wrapper.emitted('changed')).toBeUndefined()
    })

    it('размонтирование снимает таймер', async () => {
        const timersBefore = vi.getTimerCount()
        const wrapper = mount(Search, { props: { header: 'Поиск' } })

        await wrapper.get('input').setValue('евро')
        expect(vi.getTimerCount()).toBe(timersBefore + 1)

        wrapper.unmount()
        expect(vi.getTimerCount()).toBe(timersBefore)
    })
})

describe('Search: фокус после ластика', () => {
    // Фокус на ластике — как после Tab; в happy-dom :focus-visible равен :focus.
    async function pressEraser(wrapper, { visible = true, moveFocusTo = null } = {}) {
        const eraser = wrapper.findAll('button').find((button) => button.find('path[d="M6 18L18 6M6 6l12 12"]').exists())
        const control = wrapper.get('input').element
        const focus = vi.spyOn(control, 'focus')
        if (!visible) {
            const matches = eraser.element.matches.bind(eraser.element)
            vi.spyOn(eraser.element, 'matches').mockImplementation((selector) => (selector === ':focus-visible' ? false : matches(selector)))
        }
        eraser.element.focus()

        await eraser.trigger('click')
        moveFocusTo?.focus()
        await Promise.all(eraser.element.getAnimations().map((animation) => animation.finished))
        await flushPromises()

        return focus
    }

    it('с клавиатуры фокус уходит на своё управление, события — по одному', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск', modelValue: 'евро' }, attachTo: document.body })

        const focus = await pressEraser(wrapper)

        expect(document.activeElement).toBe(wrapper.get('input').element)
        expect(focus).toHaveBeenCalledTimes(1)
        expect(focus).toHaveBeenCalledWith({ preventScroll: true })
        expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
        expect(wrapper.emitted('changed')).toHaveLength(1)
    })

    it('без :focus-visible фокус не переводится', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск', modelValue: 'евро' }, attachTo: document.body })

        const focus = await pressEraser(wrapper, { visible: false })

        expect(focus).not.toHaveBeenCalled()
        expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
        expect(wrapper.emitted('changed')).toHaveLength(1)
    })

    it('фокус ушёл с ластика до конца анимации: очистка выполнена, фокус на месте', async () => {
        const wrapper = mount(Search, { props: { header: 'Поиск', modelValue: 'евро' }, attachTo: document.body })
        const outside = document.createElement('button')
        document.body.appendChild(outside)

        const focus = await pressEraser(wrapper, { moveFocusTo: outside })

        expect(focus).not.toHaveBeenCalled()
        expect(document.activeElement).toBe(outside)
        expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
        expect(wrapper.emitted('changed')).toHaveLength(1)
    })
})

describe('Search: единый фокус', () => {
    it('поле показывает фокус утилитой пакета без outline-hidden', () => {
        const classes = mount(Search, { props: { header: 'Поиск', modelValue: '' } }).get('input').classes()

        expect(classes).toContain('bb:focus:focus-ring')
        expect(classes).not.toContain('bb:focus:outline-hidden')
    })
})

describe('Search: рамка фильтра', () => {
    it('корень — высота и рамка фильтра', () => {
        const wrapper = mount(Search, { props: { header: 'Поиск' } })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['bb:h-18', 'bb:border', 'bb:border-gray-200']))
    })

    it('классы страницы — на корне вместе с рамкой пакета', () => {
        const errors = []
        const warnings = []
        const wrapper = mount(Search, {
            props: { header: 'Поиск' },
            attrs: { class: 'ml-2 h-18 border border-gray-200' },
            global: { config: { errorHandler: (error) => errors.push(error), warnHandler: (message) => warnings.push(message) } },
        })

        expect(wrapper.classes()).toEqual(expect.arrayContaining(['ml-2', 'h-18', 'border', 'border-gray-200', 'bb:h-18', 'bb:border', 'bb:border-gray-200']))
        expect(errors).toEqual([])
        expect(warnings).toEqual([])
    })
})
