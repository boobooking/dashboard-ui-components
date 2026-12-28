# Вторая строка пункта в списках выбора — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** пункт списка `SelectSingle` и `SelectMultiple` показывает необязательную вторую строку `secondary`, поиск идёт по обеим строкам.

**Architecture:** `secondary` — поле пункта. `itemSecondary` в миксине `withListSearch` приводит его к строке, ядра передают строку в `ListElement`, `visibleItems` ищет по обеим строкам. Обёртки не меняются.

**Tech Stack:** Vue 3.5, Tailwind 4 с префиксом `bb:`, Vitest + happy-dom, Playwright (Chromium, WebKit).

**Spec:** `docs/superpowers/specs/2026-12-28-select-item-secondary-design.md`

## Global Constraints

- Ветка `feat/select-item-secondary`; коммиты conventional по-русски, без `--no-verify`.
- Вторая строка: `bb:text-gray-600`, `bb:text-[calc(1em-2px)]`. Высота пункта без разделителя: 36px с одной строкой, 56px с двумя.
- `secondary`: `null`, `undefined`, `''` — второй строки нет; число — его запись; без предупреждений Vue.
- `secondary` на кнопку списка не попадает: один выбранный пункт — `name`, несколько — «Выбрано: N».
- Вывод тестов чистый: ни предупреждений, ни ошибок.
- `DataTable`: меняется только цвет второй строки; `muted` остаётся `gray-400`.
- Версия, тег и публикация — вне плана.

## Review Focus

- Вторая строка длиннее основной: список расширяется под неё, текст не обрезан (Task 3).
- Пункт найден по второй строке и выбран: уходит его `id`, на кнопке `name` (Task 2).
- `name` пуст, `secondary` есть: вторая строка остаётся на своём месте, пункт 56px (Task 3).
- В одном списке пункты с `secondary` и без него: высота у каждого своя (Task 3).

### Task 1: Вторая строка пункта

**Files:**
- Modify: `src/components/ListElement.vue`, `src/listSearch.js`, `src/components/SelectSingle.vue`, `src/components/SelectMultiple.vue`
- Test: `tests/SelectSingle.test.js`, `tests/SelectMultiple.test.js`

**Interfaces:**
- Produces: метод миксина `itemSecondary(item): string`; проп `ListElement` `secondary: { type: String, default: "" }`.

- [ ] **Step 1: Тесты.** В оба файла — `describe('вторая строка пункта')`; в `SelectSingle.test.js` монтировать `mountCore`, в `SelectMultiple.test.js` — `mountSelect`.

```js
// Строки текста пункта: name и, если есть, secondary. Первый span кнопки — место галочки.
function linesOf(button) {
    return button.findAll(':scope > span:last-child > span').map((line) => line.text())
}

it.each([
    { name: 'строка', secondary: 'декабрь, 2026', expected: ['Альфа', 'декабрь, 2026'] },
    { name: 'число', secondary: 5, expected: ['Альфа', '5'] },
    { name: 'ноль', secondary: 0, expected: ['Альфа', '0'] },
    { name: 'пустая строка', secondary: '', expected: ['Альфа'] },
    { name: 'null', secondary: null, expected: ['Альфа'] },
    { name: 'undefined', secondary: undefined, expected: ['Альфа'] },
])('secondary — $name', async ({ secondary, expected }) => {
    // items: [{ id: 'a', name: 'Альфа', secondary }], открыть список
    expect(linesOf(itemButtons(wrapper)[0])).toEqual(expected)
})

it('на кнопке списка только name', () => {
    // тот же пункт с secondary: 'декабрь, 2026', он выбран
    expect(triggerOf(wrapper).text()).toBe('Альфа')
})

// Только SelectMultiple: два пункта с secondary, выбраны оба.
it('несколько выбранных пунктов с secondary — счётчик', () => {
    expect(triggerOf(wrapper).text()).toBe('Выбрано: 2')
})
```

- [ ] **Step 2: RED.** `npx vitest run --dir tests SelectSingle.test SelectMultiple.test` — тесты `secondary` падают: вложенных строк нет.
- [ ] **Step 3: `itemSecondary(item)`** в `src/listSearch.js` рядом с `itemName`, то же приведение к строке для `item.secondary`. Оба ядра передают `:secondary="itemSecondary(item)"` в `list-element`.
- [ ] **Step 4: Разметка `ListElement.vue`.** Последний `span` вместо `v-text="name"` содержит строки; высоту 36px и 56px дают отступы и `leading-5`, отдельной ветки для одной строки нет. `bb:h-5` держит место пустого `name`: пустой flex-потомок строки текста не создаёт. Место галочки не меняется.

```html
<span class="bb:flex bb:flex-col bb:items-start bb:py-2 bb:pr-6 bb:leading-5 bb:whitespace-nowrap bb:select-none bb:pointer-events-none bb:cursor-default">
    <span class="bb:h-5" v-text="name" />
    <span v-if="secondary !== ''" class="bb:h-5 bb:text-gray-600 bb:text-[calc(1em-2px)]" v-text="secondary" />
</span>
```

- [ ] **Step 5: GREEN.** `npm test` — все файлы проходят, вывод чистый.
- [ ] **Step 6: Commit** `feat: добавить вторую строку пункта в списках выбора`.

### Task 2: Поиск по обеим строкам

**Files:**
- Modify: `src/listSearch.js` (`visibleItems` и комментарий над ним)
- Test: `tests/SelectSingle.test.js`, `tests/SelectMultiple.test.js`

**Interfaces:**
- Consumes: `itemSecondary(item): string` из Task 1.

- [ ] **Step 1: Тесты** в блоках поиска обоих файлов, `withSearch: true`. `namesOf` — первая строка каждого видимого пункта (`linesOf(button)[0]`).

```js
const searchItems = [
    { id: 'a', name: 'Альфа', secondary: 'декабрь' },
    { id: 'b', name: 'Бета', secondary: 'январь' },
    { id: 'c', name: 'Декабрист' },
]

it.each([
    { query: 'бета', expected: ['Бета'] },
    { query: ' ЯНВ ', expected: ['Бета'] },
    { query: 'декабр', expected: ['Альфа', 'Декабрист'] },
    { query: 'альфа декабрь', expected: [] },
    { query: 'альфадекабрь', expected: [] },
])('поиск «$query» по обеим строкам', async ({ query, expected }) => {
    expect(namesOf(wrapper)).toEqual(expected)
})

it('пункт, найденный по второй строке, выбирается', async () => {
    // запрос 'янв', клик по единственному пункту; modelValue возвращается в проп
    // SelectSingle: update:modelValue — 'b'; SelectMultiple — ['b']
    expect(triggerOf(wrapper).text()).toBe('Бета')
})
```

- [ ] **Step 2: RED.** Та же команда, что в Task 1: падают «ЯНВ», «декабр» и выбор по второй строке.
- [ ] **Step 3: `visibleItems`** — пункт остаётся, если запрос содержится в `itemName(item)` или в `itemSecondary(item)`, каждая в нижнем регистре; строки не склеивать. Комментарий описывает обе строки.
- [ ] **Step 4: GREEN.** `npm test`, вывод чистый.
- [ ] **Step 5: Commit** `feat: искать в списках выбора по обеим строкам`.

### Task 3: Playground, браузерные тесты, README

**Files:**
- Modify: `playground/App.vue`, `README.md`
- Create: `e2e/selectItemSecondary.e2e.js`

- [ ] **Step 1: Playground.** После раздела `SelectMultipleFilter` — раздел `<h2>Вторая строка пункта</h2>`: `select-multiple-filter header="Группа рассылки" with-search` и `select-single-form label="Группа в форме"`, у обоих `:items="secondaryItems"`, у каждого своё значение в `data`.

```js
secondaryItems: [
    { id: 'alfa', name: 'Альфа', secondary: 'Альфа Дебетовая 1000р, декабрь, 2026' },
    { id: 'sber', name: 'Детская СберКарта 4' },
    { id: 'pension', name: 'Перевод пенсии в Сбер', secondary: 'декабрь, 2026' },
],
```

- [ ] **Step 2: e2e** для обеих страниц (`pages`) и обоих полей. Открыть список через `scrollToTrigger` и `openMenuByClick`; пункты — прямые `button` списка.
  - `clientHeight` трёх пунктов: 56, 36, 56 — без разделителя; у «Альфа» после очистки текста первой строки через `evaluate` — по-прежнему 56;
  - вторая строка: `expectColor(line, 'color', 'gray-600')`; `font-size` основной минус `font-size` второй — 2px; у поля формы — ровно 14px и 12px;
  - левые края текста обеих строк совпадают (`toBeCloseTo(…, 0)`); мерить `Range` по содержимому строки, как в `e2e/fieldDescription.e2e.js`, а не сам `span`;
  - центр галочки по вертикали совпадает с центром основной строки, допуск 1px: выбрать и проверить «Альфа» (две строки) и «Детская СберКарта 4» (одна);
  - у открытого списка `scrollWidth` не больше `clientWidth`, правый край второй строки «Альфа» не выходит за правый край списка;
  - у фильтра с поиском после запроса «пенси» пункта «Альфа» нет, а ширина списка та же, что при открытии. Первый замер — через два кадра анимации после открытия: `fitPopover` и `keepSize` работают в кадре; второй — после того как пункт исчез;
  - `getByRole('button', { name: 'Альфа Альфа Дебетовая 1000р, декабрь, 2026', exact: true })` в списке находит пункт.
- [ ] **Step 3:** `npm run test:browser` — весь набор проходит в Chromium и WebKit. Проверка, что тест ловит ошибку: без `bb:items-start` или без класса размера он падает; после проверки классы вернуть.
- [ ] **Step 4: README.** Таблицы `SelectSingleFilter`, `SelectSingleForm`, `SelectMultipleFilter`, `SelectMultipleForm`: `items` — «Массив `{ id, name, secondary }`». В `SelectSingleFilter` — абзац о `secondary`: необязателен, серая вторая строка на размер меньше, пустое значение — строки нет, `secondary` видна только в списке и на кнопку не попадает; `SelectMultipleFilter` ссылается на него, его описание надписи («один — его название; несколько — Выбрано: 3») не меняется. В обоих описаниях `with-search` — запрос должен содержаться в `name` или в `secondary`.
- [ ] **Step 5:** `npm test` и `npm run build` — чисто.
- [ ] **Step 6: Commit** `docs: описать вторую строку пункта, добавить пример и e2e`.

### Task 4: Цвет второй строки `DataTable`

**Files:**
- Modify: `src/components/DataTable.vue`, `README.md`
- Test: `tests/DataTable.test.js` (тест «ячейка по умолчанию: основная строка, серая вторая, muted»)

- [ ] **Step 1: Тест.** Вторая строка `vendor` — `bb:text-gray-600`; проверка `amount` (`muted`) остаётся `bb:text-gray-400`.
- [ ] **Step 2: RED.** `npx vitest run --dir tests DataTable.test` — падает только эта проверка.
- [ ] **Step 3:** в `DataTable.vue` у `div` с `column.secondary` класс `bb:text-gray-400` заменить на `bb:text-gray-600`.
- [ ] **Step 4: README**, «Обновление с 0.26»: вторая строка ячеек `DataTable` теперь `gray-600`, страницы менять не нужно.
- [ ] **Step 5: GREEN.** `npm test`, `npm run test:browser` — чисто.
- [ ] **Step 6: Commit** `fix: сделать вторую строку DataTable темнее`.
