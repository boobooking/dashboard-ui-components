<template>
    <button
        type="button"
        @click.prevent="toggle"
        class="bb:flex bb:w-full bb:bg-white bb:cursor-pointer bb:focus:outline-hidden bb:hover:bg-indigo-100 bb:focus:bg-indigo-100"
    >
        <!-- Содержимое кнопки не ловит указатель и без курсора-руки:
             см. README, «Клавиатурная навигация». -->
        <span class="bb:flex bb:w-9 bb:h-9 bb:items-center bb:justify-center bb:pointer-events-none bb:cursor-default">
            <svg v-show="isChecked" class="bb:w-5 bb:h-5 bb:fill-current bb:text-green-300" viewBox="0 0 20 20" aria-hidden="true">
                <path
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clip-rule="evenodd"
                    fill-rule="evenodd"
                />
            </svg>
        </span>
        <!-- Высоту пункта дают отступы и строки по 20px: 36px с одной строкой,
             56px с двумя. h-5 держит место пустого name. -->
        <span class="bb:flex bb:flex-col bb:items-start bb:py-2 bb:pr-6 bb:leading-5 bb:whitespace-nowrap bb:select-none bb:pointer-events-none bb:cursor-default">
            <span class="bb:h-5" v-text="name" />
            <span v-if="secondary !== ''" class="bb:h-5 bb:text-gray-400 bb:text-[calc(1em-2px)]" v-text="secondary" />
        </span>
    </button>
</template>

<script>
export default {
    props: {
        isChecked: {
            type: Boolean,
            default: false,
        },
        name: {
            type: String,
        },
        // Вторая строка: серая, на 2px меньше name. Пустая — строки нет.
        secondary: {
            type: String,
            default: "",
        },
    },

    emits: ["clicked"],

    methods: {
        toggle() {
            this.$emit("clicked");
        },
    },
};
</script>
