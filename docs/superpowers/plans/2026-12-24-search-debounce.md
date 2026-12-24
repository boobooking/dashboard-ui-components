# Search: пауза перед `changed` — план реализации

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `Search` шлёт `changed` через 300 мс после последнего ввода; выпуск 0.26.3.

**Spec:** `docs/superpowers/specs/2026-12-24-search-debounce-design.md`.

## Global Constraints

- Ветка `main`; коммиты conventional по-русски, без `--no-verify`.
- Пауза 300 мс; ластик — сразу; `update:modelValue` — сразу.
- Проверка: `npx vitest run --dir tests` чистый, `npm run build`, `npm run test:browser`.

### Task 1: Тесты и исправление

**Files:** `tests/Search.test.js`, `src/components/Search.vue`.

- [ ] **Step 1: Тесты** по спеке §6, новый `describe('Search: пауза перед changed')` с `vi.useFakeTimers()` в `beforeEach` и `vi.useRealTimers()` в `afterEach`. Существующий тест «при вводе под v-model родителя шлёт по одному событию без эха» переводится на эти же таймеры: сразу после ввода `changed` нет, после `vi.advanceTimersByTime(300)` — один.
- [ ] **Step 2: RED.** `npx vitest run --dir tests Search` — новые тесты набора падают, потому что `changed` приходит сразу. Тест размонтирования проверяется отдельно: без `beforeUnmount` он обязан падать.
- [ ] **Step 3: Исправление** в `Search.vue`. В шаблоне у `cross-button` рядом с `@clicked="clearInput"` — `@click="cancelCommit"`: `clicked` приходит после анимации крестика, а снять ожидающий `changed` нужно в момент клика. В скрипте:

```js
const DEBOUNCE_MS = 300;

created() {
    // Нереактивное поле: таймер в шаблоне не нужен.
    this.debounceTimer = null;
},

beforeUnmount() {
    this.cancelCommit();
},

watch: {
    // Прежний комментарий остаётся.
    modelValue(value) {
        const text = value ?? ''

        // Эхо своего v-model: паузу не трогаем.
        if (text === this.search) {
            return
        }

        // Набранного текста уже нет — отправлять по нему нечего.
        this.cancelCommit()
        this.search = text
    },
},

methods: {
    clearInput() {
        this.moveFocusFromEraser()
        this.search = ''
        this.$emit('update:modelValue', this.search)
        this.commit()
    },
    // Значение родитель получает сразу, а changed — после паузы в наборе:
    // страница по нему перезапрашивает выдачу.
    startSearch() {
        this.$emit('update:modelValue', this.search);
        this.cancelCommit();
        this.debounceTimer = setTimeout(() => this.commit(), DEBOUNCE_MS);
    },
    cancelCommit() {
        clearTimeout(this.debounceTimer);
    },
    commit() {
        this.cancelCommit();
        this.$emit('changed');
    },
},
```

- [ ] **Step 4: GREEN** — `npx vitest run --dir tests`, `npm run test:browser`.
- [ ] **Step 5: Коммит** — `fix: слать changed у Search после паузы в наборе`.

### Task 2: README и выпуск

- [ ] **Step 1:** README по спеке §7; `git diff --check`; коммит `docs: описать паузу Search`.
- [ ] **Step 2: Выпуск** (решение владельца): `npm version 0.26.3 --no-git-tag-version`, тесты и сборка, коммит `chore: поднять версию до 0.26.3`, тег `v0.26.3`, push `main` и тега, Publish в Actions успешен, `npm view @boobooking/dashboard-ui-components dist-tags.latest` = `0.26.3`.
