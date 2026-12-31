<template>
    <div
        class="bb:box-border bb:relative bb:w-[calc(100%-6rem)] bb:my-6 bb:mx-auto bb:bg-white bb:shadow-xl bb:rounded-lg"
        :class="[
            {
                'bb:max-w-xl': resolvedWidth === 'xl',
                'bb:max-w-4xl': resolvedWidth === '4xl',
                'bb:max-w-7xl': resolvedWidth === '7xl',
            },
            $attrs.class,
        ]"
        :style="$attrs.style"
        v-bind="{ ...forwardedAttrs() }"
    >
        <!-- По бокам карточка всегда оставляет по 3rem — 1rem зазора и 2rem
             крестика, даже когда крестика нет. Он снаружи на любой ширине
             окна, и вёрстка содержимого от него не зависит. -->
        <slot :close="close"></slot>

        <!-- После слота: в порядке табуляции крестик идёт за содержимым.
             Доступное имя — скрытая подпись в слоте CrossButton. -->
        <cross-button
            v-if="canClose"
            size="large"
            class="bb:absolute bb:top-0 bb:left-full bb:mt-6 bb:ml-4 bb:w-8 bb:h-8"
            @clicked="close"
        >{{ texts.back }}</cross-button>
    </div>
</template>

<script>
import CrossButton from "./CrossButton.vue";
import { withLang } from "../lang.js";
import { assign, normalizeAddress, pathOf, release, setFallback, sync } from "../windows.js";

const WIDTHS = ["xl", "4xl", "7xl"];

// Карточка отдельной страницы. Крестик и close() ведут туда, откуда
// карточку открыли: адрес прежней страницы помнит окно плагина
// dashboardUi (src/windows.js), а без него — fallback-url. Истории
// браузера карточка не касается. У корня нет bb-dashboard-ui: ресет
// пакета накрыл бы разметку страницы в слоте, в том числе поля
// @tailwindcss/forms. box-border задан явно — ресет его не даёт, а без
// preflight приложения карточка с отступами стала бы шире.
export default {
    components: { CrossButton },

    mixins: [withLang],

    // Когда PageCard — постоянный макет Inertia, ему атрибутами приходят
    // пропы страницы, и в разметку они попасть не должны. Классы и стиль
    // приложения ставятся на корень явно, data-* и aria-* — через
    // forwardedAttrs(). Комментарий стоит здесь, а не над корнем шаблона:
    // комментарий перед корнем превратил бы его во фрагмент.
    inheritAttrs: false,

    props: {
        width: {
            type: String,
            default: "xl",
            validator: (value) => WIDTHS.includes(value),
        },
        // Куда закрываться, если адреса возврата нет: F5, новая вкладка,
        // прямая ссылка, приложение без currentUrl.
        fallbackUrl: {
            type: String,
            default: null,
        },
        // Общий ключ окна для карточки из нескольких страниц; без него —
        // путь страницы.
        windowKey: {
            type: String,
            default: null,
        },
    },

    data() {
        return {
            // Адрес возврата окна карточки; null — окна нет или открыли
            // без прежней страницы. Назначается после монтирования: на
            // сервере окон нет.
            returnAddress: null,
        };
    },

    computed: {
        resolvedWidth() {
            return WIDTHS.includes(this.width) ? this.width : "xl";
        },

        windows() {
            return this.uiSettings.windows;
        },

        resolvedKey() {
            if (this.windowKey !== null && this.windowKey !== "") {
                return this.windowKey;
            }

            return this.windows === null ? null : pathOf(this.windows.page.address);
        },

        target() {
            if (this.returnAddress !== null) {
                return this.returnAddress;
            }

            return this.fallbackUrl === null || this.fallbackUrl === "" ? null : this.fallbackUrl;
        },

        canClose() {
            return this.target !== null;
        },
    },

    watch: {
        fallbackUrl() {
            if (this.windows !== null) {
                setFallback(this.windows.state, this, this.fallbackAddress());
            }
        },
    },

    mounted() {
        if (this.windows === null) {
            return;
        }

        this.returnAddress = assign(this.windows.state, this, this.resolvedKey, this.fallbackAddress()).returnAddress;

        // После отрисовки: карточку, которую уносит переход, к этому
        // моменту уже размонтировали, её слежение остановлено, и окно
        // новой страницы она себе не возьмёт.
        this.$watch(
            () => [this.windows.page.number, this.resolvedKey],
            () => this.syncWindow(),
            { flush: "post" },
        );
    },

    beforeUnmount() {
        if (this.windows !== null) {
            release(this.windows.state, this);
        }
    },

    methods: {
        fallbackAddress() {
            return normalizeAddress(this.fallbackUrl, window.location.origin);
        },

        // Атрибуты приложения, которые не могут быть пропами страницы:
        // пропы Inertia — имена вида group и orders, без data- и aria-.
        forwardedAttrs() {
            return Object.fromEntries(
                Object.entries(this.$attrs).filter(([name]) => name.startsWith("data-") || name.startsWith("aria-")),
            );
        },

        syncWindow() {
            const result = sync(this.windows.state, this, this.resolvedKey, this.fallbackAddress());

            if (result.rejected) {
                console.warn(`PageCard: ключ окна сменился на «${this.resolvedKey}» без смены страницы — карточка остаётся в окне «${result.key}»`);
            }

            this.returnAddress = result.window.returnAddress;
        },

        // То же, что крестик: «Отмена» страницы и возврат после успешного
        // действия. Окно закрывается не здесь, а когда страница-цель
        // показана: неуспешный переход оставляет его открытым.
        close() {
            const target = this.target;

            if (target === null) {
                return;
            }

            const navigate = this.uiSettings.navigate;

            if (navigate === null) {
                window.location.assign(target);

                return;
            }

            navigate(target);
        },
    },
};
</script>
