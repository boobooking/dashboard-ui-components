<template>
    <div class="page">
        <h1>dashboard-ui-components</h1>

        <section>
            <h2>Dot</h2>
            <div class="demo-row">
                <dot color="red-pale"/>
                <dot color="green-pale"/>
                <dot color="red-pale" :with-pulse="true"/>
                <dot v-for="color in colors" :key="color" :color="color"/>
            </div>
        </section>

        <section>
            <h2>RussianMobileFilter</h2>
            <russian-mobile-filter v-model="phone" header="Телефон" @changed="phoneCommits++"/>
            <p>Значение: {{ phone === '' ? '(пусто)' : phone }}, запросов: {{ phoneCommits }}</p>
        </section>

        <section>
            <h2>Search</h2>
            <search v-model="search" header="Поиск"/>
            <p>Значение: {{ search === '' ? '(пусто)' : search }}</p>

            <h3>В окне со своей рамкой: заголовок, поле и ластик помещаются, углы не перекрыты</h3>
            <!-- Классы Tailwind собирает страница приложения, demo-window — правило голой страницы. -->
            <search class="border border-gray-300 rounded-md overflow-hidden demo-window" header="Search" v-model="windowSearch"/>
        </section>

        <!-- Основной способ: точки появляются после «Создать», ввод в поле снимает свою,
             а стирание поля ставит точку снова; номер закрывающего документа показывает точку «сразу», пока поле пусто. -->
        <section>
            <h2>FormInput</h2>
            <div class="demo-form">
                <form-input v-model="adminName" label="Имя" :is-required="markAdminName"/>
                <form-input v-model="adminEmail" label="Email" type="email" :is-required="markAdminEmail"/>
                <form-input v-model="adminPassword" label="Пароль" type="password" autocomplete="new-password" :is-required="markAdminPassword"/>
                <div class="demo-row">
                    <button type="button" class="demo-button" @click="createAdmin">Создать</button>
                </div>
                <p>Значения: «{{ adminName }}», «{{ adminEmail }}», «{{ adminPassword }}»</p>
                <form-input v-model="documentNumber" label="Номер закрывающего документа" :is-required="documentNumber.trim() === ''"/>
                <!-- SelectSingleForm под полями FormInput: подпись, рамка и высота те же. -->
                <select-single-form label="Вендор" :items="vendorItems" v-model="formVendor"/>
                <select-single-form label="Сертификат" :items="longItems" v-model="formCertificate" is-required/>
                <select-single-form label="Без пунктов" :items="[]"/>
                <!-- SelectMultipleForm: список с поиском и обязательное поле. -->
                <select-multiple-form label="Бренд" :items="brandItems" v-model="formBrands"/>
                <select-multiple-form label="Мероприятие" :items="eventItems" v-model="formEvents" with-search is-required/>
                <!-- SelectDateForm: одно поле даты в рамке, без подсказки. -->
                <select-date-form label="Дата" v-model="formDay"/>
                <!-- SelectDateIntervalForm: два поля дат, у каждого своя рамка. -->
                <select-date-interval-form label="Период" v-model:date-from="formDateFrom" v-model:date-to="formDateTo"/>
                <select-date-interval-form label="Период оплаты" v-model:date-from="formDateFrom" v-model:date-to="formDateTo" is-required/>
            </div>
        </section>

        <section>
            <h2>FormTextarea</h2>
            <div class="demo-form">
                <form-textarea label="Комментарий" description="Видит только администратор"/>
                <form-textarea v-model="reminderText" label="Текст сообщения" :is-required="reminderText.trim() === ''" :character-limit="279"/>
                <form-textarea v-model="overLimitText" label="Сверх лимита" :character-limit="279"/>
                <form-textarea label="Десять строк" :rows="10"/>
                <!-- font-mono собирает Tailwind страницы приложения, demo-mono — правило голой страницы. -->
                <form-textarea label="Ключи" field-class="font-mono demo-mono" :rows="4"/>
                <form-textarea v-model="disabledText" label="Заблокировано" disabled :character-limit="279"/>
                <form-textarea label="Очень длинный заголовок поля, который не помещается в одну строку и переносится" :character-limit="279"/>
            </div>
        </section>

        <!-- Копия формы мероприятия russia: «Название» стоит первым, чтобы Tab входил в карточки из поля. -->
        <section>
            <h2>SelectSingleCards и SelectMultipleList</h2>
            <div class="demo-form">
                <form-input label="Название" v-model="eventName"/>
                <select-single-cards label="Бренд" :items="eventBrandItems" v-model="eventBrand" :is-required="eventBrand === null"/>
                <select-single-cards label="Способ валидации участника" :items="eventValidationItems" v-model="eventValidation"/>
                <select-multiple-list label="Участники" :items="participantItems" v-model="eventParticipants" :is-required="eventParticipants.length === 0"/>
                <select-multiple-list label="Участники в три колонки" :items="participantItems" v-model="participantsThree" :columns="3"/>
                <select-multiple-list label="Четыре пункта в три колонки" :items="participantItems.slice(0, 4)" v-model="participantsFour" :columns="3"/>
                <p>Выбрано: {{ JSON.stringify({ brand: eventBrand, validation: eventValidation, participants: eventParticipants }) }}</p>
            </div>
        </section>

        <section>
            <h2>Панель фильтров</h2>
            <!-- Семь фильтров в одном ряду: четыре с пунктами, фильтр без пунктов, телефон и поиск; высота и рамки одинаковые. -->
            <div class="demo-row">
                <select-single-filter header="Вендор" :items="vendorItems" v-model="vendor"/>
                <select-multiple-filter header="Бренд" :items="brandItems" v-model="brands"/>
                <select-date-filter header="Дата" v-model="day"/>
                <select-date-interval-filter header="Интервал" v-model:date-from="dateFrom" v-model:date-to="dateTo"/>
                <select-single-filter header="Без пунктов" :items="[]"/>
                <russian-mobile-filter header="Телефон"/>
                <search header="Поиск"/>
            </div>
        </section>

        <section>
            <h2>SelectDateIntervalFilter</h2>
            <select-date-interval-filter
                header="Интервал"
                v-model:date-from="dateFrom"
                v-model:date-to="dateTo"
            />
            <p>С {{ dateFrom || '(пусто)' }} по {{ dateTo || '(пусто)' }}</p>

            <h3>У правого края: календарь прижимается правым краем к полю</h3>
            <div class="demo-end">
                <select-date-interval-filter
                    header="Интервал у края"
                    v-model:date-from="edgeDateFrom"
                    v-model:date-to="edgeDateTo"
                />
            </div>
        </section>

        <section>
            <h2>SelectSingleFilter</h2>
            <!-- Фильтр без пунктов рядом с фильтром с пунктами: высота и рамка одинаковые. -->
            <div class="demo-row">
                <select-single-filter
                    header="Вендор"
                    :items="vendorItems"
                    v-model="vendor"
                    @changed="vendorCommits++"
                />
                <select-single-filter header="Без пунктов" :items="[]"/>
            </div>
            <p>Выбрано: {{ vendor === null ? '(ничего)' : vendor }}, запросов: {{ vendorCommits }}</p>

            <h3>Длинный список: прокрутка внутри, у нижнего края окна — вверх</h3>
            <select-single-filter header="Сертификат" :items="longItems" v-model="longItem"/>
        </section>

        <section>
            <h2>SelectMultipleFilter</h2>
            <select-multiple-filter
                header="Бренд"
                :items="brandItems"
                v-model="brands"
                @changed="brandCommits++"
            />
            <p>Выбрано: {{ brands.length === 0 ? '(ничего)' : brands.join(', ') }}, запросов: {{ brandCommits }}</p>

            <h3>Длинный список с поиском: поле не двигается при наборе, у нижнего края окна — вверх</h3>
            <select-multiple-filter header="Мероприятие" :items="eventItems" v-model="events" with-search/>
        </section>

        <!-- Пункты с secondary и без него в одном списке; самая широкая строка — вторая. -->
        <section>
            <h2>Вторая строка пункта</h2>
            <select-multiple-filter header="Группа рассылки" :items="secondaryItems" v-model="secondaryGroups" with-search/>
            <div class="demo-form demo-gap">
                <select-single-form label="Группа в форме" :items="secondaryItems" v-model="secondaryGroup"/>
            </div>
        </section>

        <!-- Значения всех примеров — в строке под ними, там же счётчик changed перевода.
             Тот же перевод показывает смену числа знаков, а единственная XOF — самую
             длинную метку в блоке валюты. -->
        <section>
            <h2>Валюта и сумма</h2>
            <div class="demo-form">
                <select-currency-form label="Валюта договора" v-model="formCurrency"/>
                <amount-form label="Сумма перевода" :currencies="['RUB', 'USD', 'JPY', 'KWD', 'XOF']" v-model="transfer" @changed="transferChanges += 1"/>
                <amount-form label="Сумма в рублях" :currencies="['RUB']" v-model="rubleAmount"/>
                <amount-form label="Сумма во франках КФА" :currencies="['XOF']" v-model="xofAmount"/>
                <amount-form label="Сумма без крестика" :with-eraser="false" v-model="plainAmount"/>
                <amount-form label="Сумма на английском" lang="en" :currencies="['USD']" v-model="englishAmount"/>
                <amount-form label="Сумма без валют" :currencies="[]" v-model="blockedAmount"/>
                <amount-interval-form
                    label="Диапазон суммы"
                    v-model:amount-from="formAmountFrom"
                    v-model:amount-to="formAmountTo"
                    v-model:currency="formAmountCurrency"
                />
                <select-single-form label="Вендор с поиском" :items="vendorItems" v-model="searchVendor" with-search/>
            </div>
            <div class="demo-row demo-gap">
                <select-currency-filter header="Валюта отчёта" v-model="filterCurrency"/>
                <amount-interval-filter
                    header="Сумма заказа"
                    v-model:amount-from="filterAmountFrom"
                    v-model:amount-to="filterAmountTo"
                    v-model:currency="filterAmountCurrency"
                />
                <amount-interval-filter
                    header="Сумма заказа в рублях"
                    :with-currency="false"
                    currency="RUB"
                    v-model:amount-from="rubleAmountFrom"
                    v-model:amount-to="rubleAmountTo"
                />
                <select-single-filter header="Вендор с поиском в панели" :items="vendorItems" v-model="searchFilterVendor" with-search/>
            </div>
            <p data-testid="amount-values">{{ JSON.stringify(amountValues) }}</p>
        </section>

        <section>
            <h2>Цвета</h2>
            <table class="demo-colors">
                <tbody>
                    <tr>
                        <th>имя</th><th>InfoPill</th><th>ActionPill</th><th>кнопка, стрелка и пункт меню</th><th>Dot</th>
                    </tr>
                    <tr>
                        <td>без цвета</td><td>—</td><td>—</td>
                        <td><dropdown-button-with-action :actions="[{ label: 'Посмотреть', href: '#view' }, { label: 'Пункт', onSelect: countSelection }]"/></td>
                        <td>—</td>
                    </tr>
                    <tr v-for="color in colors" :key="color">
                        <td>{{ color }}</td>
                        <td><info-pill :text="color === 'indigo-pale' ? 'Найдено: 40' : 'статус'" :color="color"/></td>
                        <td><action-pill icon="download" title="скачать xlsx" :color="color" :is-loading="pillsLoading" loading-text="формируется отчёт"/></td>
                        <td><dropdown-button-with-action :actions="[{ label: 'Действие', color, onSelect: countSelection }, { label: 'Пункт', color, onSelect: countSelection }]"/></td>
                        <td><dot :color="color"/></td>
                    </tr>
                </tbody>
            </table>
            <h3>Полоска строки</h3>
            <data-table
                :rows="stripeRows"
                :columns="[{ key: 'name', label: 'имя' }]"
                row-key="uuid"
                :row-stripe="(row) => row.color"
            />
            <p><button type="button" class="demo-button" @click="pillsLoading = !pillsLoading">isLoading у пилюль таблицы: {{ pillsLoading ? 'да' : 'нет' }}</button></p>
        </section>

        <section>
            <h2>ErrorMessages</h2>
            <error-messages :messages="errorObject"/>
            <error-messages class="demo-gap" :messages="errorArray" type="dangerous"/>
        </section>

        <!-- Нажатия обычных кнопок и переход ссылки — в строке под выключенными
             кнопками; отправки и отмены формы — в строке под формой. -->
        <section>
            <h2>ActionButton</h2>
            <h3>Без цвета и двенадцать цветов</h3>
            <div class="demo-row">
                <action-button label="Без цвета" @click="buttonClicks++"/>
                <action-button v-for="color in colors" :key="color" :label="color" :color="color" @click="buttonClicks++"/>
            </div>

            <h3>Иконки</h3>
            <div class="demo-row">
                <action-button v-for="icon in icons" :key="icon" :label="icon" :icon="icon" @click="buttonClicks++"/>
            </div>

            <h3>Ссылка: переход через navigate</h3>
            <div class="demo-row">
                <action-button label="Создать пользователя" color="indigo-solid" icon="plus" href="#create"/>
            </div>

            <h3>Растянутая на всю ширину</h3>
            <div style="width: 12rem;">
                <action-button label="Создать" color="green-solid" style="width: 100%;" @click="buttonClicks++"/>
                <action-button label="Создать пользователя" color="indigo-solid" href="#create" style="width: 100%; margin-top: 8px;"/>
            </div>

            <h3>Выключенные</h3>
            <div class="demo-row">
                <action-button label="Без цвета" :is-disabled="buttonsAreDisabled" @click="buttonClicks++"/>
                <action-button label="green-solid" color="green-solid" :is-disabled="buttonsAreDisabled" @click="buttonClicks++"/>
                <action-button label="green-pale" color="green-pale" :is-disabled="buttonsAreDisabled" @click="buttonClicks++"/>
                <button type="button" class="demo-button" @click="buttonsAreDisabled = !buttonsAreDisabled">isDisabled: {{ buttonsAreDisabled ? 'да' : 'нет' }}</button>
            </div>
            <p>Нажатий кнопок: {{ buttonClicks }}, последний переход: {{ lastNavigation || '—' }}</p>

            <h3>Форма: «Создать» отправляет форму</h3>
            <form class="demo-form" @submit.prevent="buttonFormSubmits++">
                <form-input v-model="buttonFormName" label="Название группы"/>
                <div class="demo-row demo-row-end">
                    <action-button label="Отмена" @click="buttonFormCancels++"/>
                    <action-button label="Создать" color="green-solid" type="submit"/>
                </div>
            </form>
            <p>Отправок формы: {{ buttonFormSubmits }}, отмен: {{ buttonFormCancels }}</p>
        </section>

        <section>
            <h2>ActionPill и downloadFile</h2>
            <div class="demo-row">
                <action-pill icon="download" title="скачать report.csv" loading-text="формируется отчёт" :is-loading="downloadLoading" @click="downloadSample('report.csv')"/>
                <action-pill icon="download" title="скачать отсутствующий" loading-text="формируется отчёт" :is-loading="downloadLoading" @click="downloadSample('missing.csv')"/>
                <action-pill icon="refresh" title="запросить статусы" loading-text="запрашиваем статусы" :is-loading="refreshLoading" @click="refreshForTwoSeconds"/>
            </div>
            <p>Скачивание: {{ downloadResult || '—' }}; запросов статусов: {{ refreshes }}</p>

            <h3>Яркий цвет и иконки перевода и обмена</h3>
            <div class="demo-row">
                <action-pill icon="bank-transfer" title="перевести на счёт" color="indigo-solid" @click="pillClicks++"/>
                <action-pill icon="currency-exchange" title="обменять валюту" color="green-solid" @click="pillClicks++"/>
                <action-pill icon="currency-exchange" title="обменять валюту" color="green-pale" @click="pillClicks++"/>
            </div>
            <p>Нажатий пилюль: {{ pillClicks }}</p>
        </section>

        <section>
            <h2>TextPopover</h2>
            <div class="demo-row demo-row-end">
                <text-popover text="Короткий текст"/>
                <text-popover :text="popoverText"/>
                <text-popover text=""/>
                <text-popover v-model="popoverIsOpen" :text="popoverText"/>
            </div>
            <p>
                Подсказка с v-model: {{ popoverIsOpen ? 'открыта' : 'закрыта' }}
                <button type="button" class="demo-button" @click="popoverIsOpen = !popoverIsOpen">Переключить снаружи</button>
                <button type="button" class="demo-button" @click="popoverText = popoverText === '' ? 'Текст вернулся' : ''">Опустошить или вернуть текст</button>
            </p>
        </section>

        <section>
            <h2>ConfirmationModal</h2>
            <div class="demo-row">
                <button type="button" class="demo-button" @click="warningModalIsOpen = true">Жёлтая</button>
                <button type="button" class="demo-button" @click="dangerousModalIsOpen = true">Красная</button>
                <dropdown-button-with-action :actions="modalMenuActions"/>
                <button type="button" class="demo-button" @click="agreementModalIsOpen = true">С согласием</button>
            </div>
            <p>Подтверждений: {{ modalConfirms }}, отмен: {{ modalCancels }}</p>
            <confirmation-modal
                :is-open="warningModalIsOpen"
                confirmation-heading="Начать отправку?"
                confirmation-text="Сообщения уйдут всем получателям группы."
                action-button-text="Начать отправку"
                @action-confirmed="modalConfirms++; warningModalIsOpen = false"
                @action-canceled="modalCancels++; warningModalIsOpen = false"
            />
            <confirmation-modal
                :is-open="dangerousModalIsOpen"
                type="dangerous"
                confirmation-heading="Удаление администратора"
                confirmation-text="Вы уверены, что хотите удалить администратора? Это действие необратимо."
                action-button-text="Удалить"
                @action-confirmed="modalConfirms++; dangerousModalIsOpen = false"
                @action-canceled="modalCancels++; dangerousModalIsOpen = false"
            />
            <confirmation-modal
                :is-open="agreementModalIsOpen"
                confirmation-heading="Выгрузка персональных данных"
                agreement-text="Подтверждаю"
                action-button-text="Скачать"
                @action-confirmed="modalConfirms++; agreementModalIsOpen = false"
                @action-canceled="modalCancels++; agreementModalIsOpen = false"
            >
                <p>Вы скачиваете файл с персональными данными. Подтвердите, что принимаете на себя связанную с этим ответственность:</p>
                <ul style="list-style-type: disc; padding-left: 1.25rem; margin-top: 0.5rem">
                    <li>Работать с ПД только <b>при наличии NDA</b></li>
                    <li><b>Не передавать ПД другим</b> сотрудникам или третьим лицам</li>
                    <li><b>Уничтожить ПД</b> после работы с ними</li>
                </ul>
            </confirmation-modal>
        </section>

        <section>
            <h2>DropdownButtonWithAction</h2>
            <h3>Одно действие: кнопка без стрелки в цвете действия</h3>
            <div class="demo-row">
                <dropdown-button-with-action :actions="[{ label: 'Посмотреть', href: '#view' }]"/>
                <dropdown-button-with-action :actions="[{ label: 'Отправить заново', color: 'yellow-pale', onSelect: countSelection }]"/>
                <dropdown-button-with-action :actions="[{ label: 'Delete', color: 'red-pale', onSelect: countSelection }]"/>
            </div>

            <h3>Несколько действий: первое — кнопка, стрелка открывает остальные</h3>
            <div class="demo-row">
                <dropdown-button-with-action :actions="menuActions"/>
                <dropdown-button-with-action :actions="retryActions"/>
                <dropdown-button-with-action :actions="deleteActions"/>
                <dropdown-button-with-action
                    v-model="dropdownIsOpen"
                    :actions="[{ label: 'С v-model', onSelect: countSelection }, { label: 'Действие', onSelect: countSelection }]"
                />
            </div>
            <p>
                Меню с v-model: {{ dropdownIsOpen ? 'открыто' : 'закрыто' }}
                <button type="button" class="demo-button" @click="dropdownIsOpen = !dropdownIsOpen">Переключить снаружи</button>
            </p>
            <p>Выбрано действий: {{ menuSelections }}, последний переход: {{ lastNavigation || '—' }}</p>

            <h3>С иконками: на кнопке и в пунктах меню</h3>
            <div class="demo-row">
                <dropdown-button-with-action :actions="[{ label: 'Добавить ключи', icon: 'plus', href: '#keys' }]"/>
                <dropdown-button-with-action :actions="iconActions"/>
                <dropdown-button-with-action
                    :actions="[{ label: 'Добавить', icon: 'plus', color: 'green-pale', onSelect: countSelection }, { label: 'Добавить в чёрный список', icon: 'plus', color: 'red-pale', onSelect: countSelection }]"
                />
                <dropdown-button-with-action :actions="solidActions"/>
            </div>
        </section>

        <section>
            <h2>HamburgerMenu</h2>
            <!-- Полоса как шапка проектов: кнопка ☰ у правого края, меню
                 профиля открывается под ней влево. -->
            <div class="demo-header">
                <span>Шапка</span>
                <hamburger-menu :actions="profileActions"/>
            </div>
            <div class="demo-header">
                <span>Шапка с иконкой</span>
                <hamburger-menu
                    :actions="[{ label: 'Добавить администратора', icon: 'plus', onSelect: countProfileSelection }, { label: 'Выйти', onSelect: countProfileSelection }]"
                />
            </div>
            <p>Выбрано действий: {{ profileSelections }}</p>
        </section>

        <section>
            <h2>DataTable</h2>

            <h3>page: пагинация, бейдж, ссылка рядом с бейджем, меню действий</h3>
            <data-table
                :rows="tableRows"
                :columns="tableColumns"
                row-key="uuid"
                :meta="{ from: 16, to: 30, total: 40 }"
                :links="{ prev: '/list?page=1', next: '/list?page=3' }"
                found-text="Найдено ордеров"
                empty-text="Не найдено ордеров"
            >
                <template #results-actions>
                    <action-pill icon="download" title="скачать xlsx" loading-text="формируется отчёт" :is-loading="downloadLoading" @click="downloadSample('report.csv')"/>
                </template>
                <template #cell-status="{ row }">
                    <info-pill :text="row.status" :color="row.statusColor"/>
                </template>
                <template #cell-actions>
                    <dropdown-button-with-action :actions="menuActions"/>
                </template>
            </data-table>
            <p>Последний переход: {{ lastNavigation || '—' }}</p>

            <h3>card: внутри белой карточки с flex-колонкой</h3>
            <div class="demo-card">
                <div class="demo-card-column">
                    <data-table
                        variant="card"
                        :rows="tableRows"
                        :columns="tableColumns"
                        row-key="uuid"
                        found-text="Найдено ордеров"
                    >
                        <template #cell-status="{ row }">
                            <info-pill :text="row.status" :color="row.statusColor"/>
                        </template>
                        <template #cell-actions>
                            <dropdown-button-with-action :actions="[{ label: 'Редактировать', href: '#edit' }, { label: 'Удалить', color: 'red-pale', onSelect: countSelection }]"/>
                        </template>
                    </data-table>
                </div>
            </div>

            <h3>Скрытый столбец, полоска строки, без пагинации</h3>
            <data-table
                :rows="tableRows"
                :columns="tableColumnsWithoutCost"
                row-key="uuid"
                :row-stripe="(row) => row.stripe"
                found-text="Найдено анкет"
            />

            <h3>Пустой список</h3>
            <data-table
                :rows="[]"
                :columns="tableColumns"
                row-key="uuid"
                :meta="{ from: null, to: null, total: 0 }"
                :links="{ prev: null, next: null }"
                found-text="Найдено ордеров"
                empty-text="Не найдено ордеров"
            />
        </section>

        <section>
            <h2>NavigationMenuElement</h2>
            <div class="demo-row">
                <navigation-menu-element name="Активный" url="/section/active" :is-active="true"/>
                <navigation-menu-element name="Обычный" url="/section/other"/>
            </div>
        </section>

        <section>
            <h2>NavigationHeader</h2>
            <div class="demo-stack">
                <navigation-header
                    class="demo-stack-wide"
                    data-demo="header-full"
                    :items="headerItems"
                    active-key="forms"
                    :actions="profileActions"
                >
                    <template #logo>
                        <svg width="40" height="20" viewBox="0 0 40 20" role="img" aria-label="Логотип">
                            <rect width="40" height="20" rx="4" fill="#4f46e5"/>
                        </svg>
                    </template>
                </navigation-header>
                <navigation-header class="demo-stack-wide" data-demo="header-plain" :items="headerItems" active-key="orders"/>
                <navigation-header
                    class="demo-stack-wide"
                    data-demo="header-unknown"
                    :items="headerItems"
                    active-key="missing"
                    :actions="profileActions"
                />
            </div>
        </section>

        <section>
            <h2>PageTabs</h2>
            <page-tabs :tabs="pageTabs" active-key="certificates"/>
            <p>Последний переход: {{ lastNavigation || '—' }}</p>
        </section>

        <section>
            <h2>lang="en"</h2>
            <div class="demo-stack">
                <select-date-interval-filter header="Period" lang="en" v-model:date-from="dateFrom" v-model:date-to="dateTo"/>
                <text-popover lang="en" text="Full text in English"/>
                <dropdown-button-with-action lang="en" :actions="[{ label: 'Action', onSelect: countSelection }, { label: 'Another action', onSelect: countSelection }]"/>
                <hamburger-menu lang="en" :actions="[{ label: 'Log out', onSelect: countProfileSelection }]"/>
                <page-tabs lang="en" :tabs="pageTabs" active-key="orders"/>
                <button type="button" class="demo-button" @click="englishModalIsOpen = true">Open modal</button>
                <confirmation-modal
                    :is-open="englishModalIsOpen"
                    lang="en"
                    confirmation-heading="Delete?"
                    confirmation-text="This cannot be undone."
                    action-button-text="Delete"
                    @action-confirmed="englishModalIsOpen = false"
                    @action-canceled="englishModalIsOpen = false"
                />
                <data-table class="demo-stack-wide" lang="en" :rows="tableRows.slice(0, 2)" :columns="tableColumnsWithoutCost" row-key="uuid" :links="{ prev: '/list?page=1', next: '/list?page=3' }" :meta="{ from: 16, to: 30, total: 40 }"/>
            </div>
        </section>

        <section id="page-card">
            <h2>PageCard</h2>
            <!-- Адреса возврата в playground нет: currentUrl не подключён.
                 Крестик ведёт на fallback-url, переход виден в строке
                 «Последний переход». -->
            <page-card class="page-card-demo" fallback-url="#page-card">
                <h3 class="page-card-demo-heading">Длинный заголовок карточки: на узком экране он переносится и не заходит под крестик</h3>
                <form-input v-model="pageCardTitle" label="Название" class="page-card-demo-field"/>
            </page-card>
            <!-- Уведомление в слоте карточки: при 1440×900 и верхе карточки на
                 y=10 его крестик лежит над крестиком карточки. Клик по нему
                 закрывает уведомление, а не карточку. -->
            <page-card class="page-card-demo page-card-demo-wide" width="7xl" fallback-url="#page-card" data-demo="notification-in-card">
                <h3 class="page-card-demo-heading">Уведомление внутри карточки</h3>
                <button type="button" class="demo-button" @click="notificationInCard = 'Уведомление поверх крестика карточки'">Показать уведомление</button>
                <notification-message v-model="notificationInCard" type="warning"/>
            </page-card>
        </section>

        <section>
            <h2>DetailList</h2>
            <page-card>
                <div class="detail-card-demo-head">
                    <h3 class="page-card-demo-heading">Визит 03.11</h3>
                </div>
                <detail-list>
                    <template v-if="detailRowsAreShown">
                        <detail-row title="Регистрация">02.11.2026 17:10</detail-row>
                        <detail-row v-if="detailPhoneIsShown" title="Телефон">+7 916 000 00 00</detail-row>
                        <detail-row title="Код">
                            12345 <info-pill class="detail-card-demo-pill" text="подтверждён" color="green-pale"/>
                        </detail-row>
                        <detail-row v-for="row in detailExtraRows" :key="row.title" :title="row.title">
                            <info-pill v-if="row.pill" :text="row.pill" color="green-pale"/>
                            <template v-else>{{ row.value }}</template>
                        </detail-row>
                        <detail-row title="Породы">
                            <div>Померанский шпиц</div>
                            <div>Мейн-кун</div>
                        </detail-row>
                        <detail-row title="IP">192.0.2.10</detail-row>
                    </template>
                </detail-list>
            </page-card>
            <p>
                <button type="button" class="demo-button" @click="detailPhoneIsShown = !detailPhoneIsShown">{{ detailPhoneIsShown ? 'Спрятать телефон' : 'Показать телефон' }}</button>
                <button type="button" class="demo-button" @click="detailRowsAreShown = !detailRowsAreShown">{{ detailRowsAreShown ? 'Спрятать все строки' : 'Показать все строки' }}</button>
            </p>
        </section>

        <section>
            <h2>Описание поля</h2>
            <div class="demo-form">
                <form-input label="FormInput" description="Описание под полем"/>
                <select-single-form label="SelectSingleForm" :items="descriptionItems" description="Описание под полем"/>
                <select-currency-form label="SelectCurrencyForm" description="Описание под полем"/>
                <select-multiple-form label="SelectMultipleForm" :items="descriptionItems" description="Описание под полем"/>
                <select-date-form label="SelectDateForm" description="Описание под полем"/>
                <select-date-interval-form label="SelectDateIntervalForm" description="Описание под полем"/>
                <amount-form label="AmountForm" description="Описание под полем"/>
                <amount-interval-form label="AmountIntervalForm" description="Описание под полем"/>
                <select-single-cards label="SelectSingleCards" :items="descriptionItems" description="Описание под полем"/>
                <select-multiple-list label="SelectMultipleList" :items="descriptionItems" description="Описание под полем"/>
                <form-textarea label="FormTextarea" description="Описание под полем"/>
                <select-single-form label="Ссылка в слоте" :items="descriptionItems">
                    <template #description>
                        Add them in <a href="#description-link" class="description-demo-link">Settings</a> first.
                    </template>
                </select-single-form>
                <div class="description-demo-narrow">
                    <form-input label="Обёртка по содержимому" description="Длинное описание не должно раздвигать поле, стоящее в обёртке без своей ширины"/>
                </div>
                <form-input label="Длинное слово" :description="'W'.repeat(200)"/>
            </div>
        </section>

        <section>
            <h2>NotificationMessage</h2>
            <div class="demo-row">
                <button type="button" class="demo-button" @click="showNotice('confirmation')">Подтверждение</button>
                <button type="button" class="demo-button" @click="showNotice('warning')">Предупреждение</button>
                <button type="button" class="demo-button" @click="showNotice('dangerous')">Ошибка</button>
            </div>
            <!-- У каждого типа свой экземпляр: роль живой области задаётся типом. -->
            <notification-message v-model="confirmationNotice" type="confirmation" notification-heading="Письмо отправлено"/>
            <notification-message v-model="warningNotice" type="warning" notification-heading="Проверьте данные"/>
            <notification-message v-model="dangerousNotice" type="dangerous" notification-heading="Ошибка отправки"/>
        </section>
    </div>
</template>

<script>
import {
    Dot,
    RussianMobileFilter,
    Search,
    SelectDateFilter,
    SelectDateForm,
    SelectDateIntervalFilter,
    SelectDateIntervalForm,
    SelectSingleFilter,
    SelectSingleForm,
    SelectSingleCards,
    SelectCurrencyFilter,
    SelectCurrencyForm,
    AmountForm,
    AmountIntervalFilter,
    AmountIntervalForm,
    SelectMultipleFilter,
    SelectMultipleForm,
    SelectMultipleList,
    InfoPill,
    ErrorMessages,
    FormInput,
    FormTextarea,
    ActionButton,
    ActionPill,
    ConfirmationModal,
    DropdownButtonWithAction,
    HamburgerMenu,
    DataTable,
    NavigationHeader,
    NavigationMenuElement,
    PageTabs,
    PageCard,
    DetailList,
    DetailRow,
    NotificationMessage,
    TextPopover,
    downloadFile,
} from '../dist/index.js';
import { lastNavigation } from './navigation-log.js';
import { COLOR_NAMES } from '../src/colors.js';
import { ACTION_ICONS } from '../src/actionIcons.js';

export default {
    components: {
        Dot,
        RussianMobileFilter,
        Search,
        SelectDateFilter,
        SelectDateForm,
        SelectDateIntervalFilter,
        SelectDateIntervalForm,
        SelectSingleFilter,
        SelectSingleForm,
        SelectSingleCards,
        SelectCurrencyFilter,
        SelectCurrencyForm,
        AmountForm,
        AmountIntervalFilter,
        AmountIntervalForm,
        SelectMultipleFilter,
        SelectMultipleForm,
        SelectMultipleList,
        InfoPill,
        ErrorMessages,
        FormInput,
        FormTextarea,
        ActionButton,
        ActionPill,
        ConfirmationModal,
        DropdownButtonWithAction,
        HamburgerMenu,
        DataTable,
        NavigationHeader,
        NavigationMenuElement,
        PageTabs,
        PageCard,
        DetailList,
        DetailRow,
        NotificationMessage,
        TextPopover,
    },

    setup() {
        return {
            lastNavigation,
        };
    },

    data() {
        return {
            adminName: '',
            adminEmail: '',
            adminPassword: '',
            documentNumber: '',
            reminderText: '',
            overLimitText: 'Напоминаем о приёме у ветеринара. '.repeat(9),
            disabledText: 'Это поле нельзя изменить',
            eventName: '',
            eventBrandItems: [
                { id: 'rc', name: 'Royal Canin' },
                { id: 'eukanuba', name: 'Eukanuba' },
            ],
            eventBrand: null,
            eventValidationItems: [
                { id: true, name: 'Самостоятельно через ввод кода СМС' },
                { id: false, name: 'При помощи промо-персонала' },
            ],
            eventValidation: true,
            participantItems: [
                { id: 'future_owner', name: 'Будущие владельцы' },
                { id: 'doctor', name: 'Ветеринарные врачи' },
                { id: 'owner', name: 'Владельцы' },
                { id: 'volunteer', name: 'Волонтёры' },
                { id: 'groomer', name: 'Грумеры' },
                { id: 'dog_trainer', name: 'Догтренеры' },
                { id: 'breeder', name: 'Заводчики' },
                { id: 'club', name: 'Клубы' },
                { id: 'seller', name: 'Продавцы' },
                { id: 'shelter_employee', name: 'Сотрудники приюта' },
                { id: 'sportsman', name: 'Спортсмены' },
                { id: 'student', name: 'Студенты' },
                { id: 'handler', name: 'Хендлеры' },
                { id: 'referee', name: 'Эксперты судьи' },
            ],
            eventParticipants: [],
            participantsThree: [],
            participantsFour: [],
            pageCardTitle: 'Поле формы',
            notificationInCard: '',
            descriptionItems: [{ id: 'a', name: 'Первый' }, { id: 'b', name: 'Второй' }],
            detailPhoneIsShown: true,
            detailRowsAreShown: true,
            // Строки из v-for идут в общем счёте чередования. Адрес — длинное
            // значение без пробелов.
            detailExtraRows: [
                { title: 'Согласие получать маркетинговые материалы', pill: 'согласен' },
                { title: 'Адрес', value: 'Длинноезначениебезпробелов'.repeat(4) },
            ],
            markAdminName: false,
            markAdminEmail: false,
            markAdminPassword: false,
            englishModalIsOpen: false,
            // Пункты NavigationHeader: адреса условные, переходов нет.
            headerItems: [
                { key: 'orders', name: 'Ордера', url: '#orders' },
                { key: 'forms', name: 'Анкеты VetKit', url: '#forms' },
                { key: 'groups', name: 'Группы', url: '#groups' },
                { key: 'users', name: 'Пользователи', url: '#users' },
            ],
            // Табы PageTabs: адреса условные, переход виден в строке «Последний переход».
            pageTabs: [
                { key: 'orders', name: 'Ордера', url: '/tabs/orders' },
                { key: 'certificates', name: 'Сертификаты', url: '/tabs/certificates' },
                { key: 'messages', name: 'Sms', url: '/tabs/messages' },
            ],
            // Имена списка цветов пакета: таблица «Цвета».
            colors: COLOR_NAMES,
            // Имена общего списка иконок: раздел «ActionButton».
            icons: Object.keys(ACTION_ICONS),
            buttonClicks: 0,
            buttonsAreDisabled: true,
            buttonFormName: '',
            buttonFormSubmits: 0,
            buttonFormCancels: 0,
            pillClicks: 0,
            stripeRows: [null, ...COLOR_NAMES].map((color) => ({ uuid: String(color), name: color || 'без цвета', color })),
            pillsLoading: false,
            downloadLoading: false,
            downloadResult: '',
            refreshLoading: false,
            refreshes: 0,
            popoverText: 'Провайдер принял сообщение, итог доставки пока не получен. Длинный текст переносится по словам и прокручивается внутри подсказки, если не помещается по высоте окна.',
            popoverIsOpen: false,
            confirmationNotice: '',
            warningNotice: '',
            dangerousNotice: '',
            phone: '',
            phoneCommits: 0,
            search: '',
            windowSearch: 'евро',
            day: '',
            dateFrom: '',
            dateTo: '',
            edgeDateFrom: '',
            edgeDateTo: '',
            vendorItems: [
                { id: 'a', name: 'Первый вендор' },
                { id: 'b', name: 'Второй вендор' },
                { id: 'c', name: 'Третий вендор с длинным именем' },
            ],
            vendor: null,
            vendorCommits: 0,
            longItem: null,
            formVendor: null,
            formCertificate: null,
            formBrands: [],
            formEvents: [],
            formDay: '',
            formDateFrom: '',
            formDateTo: '',
            brandItems: [
                { id: 'rc', name: 'Royal Canin' },
                { id: 'eukanuba', name: 'Eukanuba' },
            ],
            brands: [],
            brandCommits: 0,
            events: [],
            secondaryItems: [
                { id: 'alfa', name: 'Альфа', secondary: 'Альфа Дебетовая 1000р, декабрь, 2026' },
                { id: 'sber', name: 'Детская СберКарта 4' },
                { id: 'pension', name: 'Перевод пенсии в Сбер', secondary: 'декабрь, 2026' },
            ],
            secondaryGroups: [],
            secondaryGroup: null,
            formCurrency: null,
            filterCurrency: null,
            transfer: { amount: 123456, currency: 'USD' },
            transferChanges: 0,
            rubleAmount: { amount: 50000, currency: 'RUB' },
            xofAmount: { amount: 1500, currency: 'XOF' },
            plainAmount: null,
            englishAmount: { amount: 123456, currency: 'USD' },
            blockedAmount: { amount: 123456, currency: 'USD' },
            formAmountFrom: null,
            formAmountTo: null,
            formAmountCurrency: null,
            filterAmountFrom: null,
            filterAmountTo: null,
            filterAmountCurrency: 'USD',
            rubleAmountFrom: null,
            rubleAmountTo: null,
            searchVendor: null,
            searchFilterVendor: null,
            errorObject: {
                email: 'Неверный email',
                password: 'Пароль слишком короткий',
            },
            errorArray: [
                'Слишком длинные ключи: xxxxxxxx…',
                'Ключи уже загружены в другие сертификаты: abc-123',
            ],
            warningModalIsOpen: false,
            dangerousModalIsOpen: false,
            agreementModalIsOpen: false,
            modalConfirms: 0,
            modalCancels: 0,
            dropdownIsOpen: false,
            menuSelections: 0,
            profileSelections: 0,
            // Десять строк: таблица выше окна, у нижних строк меню
            // открывается вверх. Ширину таблицы задают столбцы без переноса:
            // при узком окне она шире карточки — проверяется горизонтальная
            // прокрутка.
            tableRows: Array.from({ length: 10 }, (_, index) => ({
                uuid: `row-${index}`,
                phone: `+7999000${String(index).padStart(4, '0')}`,
                vendor: index % 2 === 0 ? 'Сбер' : 'Озон',
                certificate: index % 2 === 0 ? 'СберКарта' : 'Подарочная карта',
                amount: `${(index + 1) * 500} ₽`,
                cost: `${(index + 1) * 2},50 ₽`,
                status: index % 3 === 0 ? 'Доставлено' : 'В очереди',
                statusColor: index % 3 === 0 ? 'green-pale' : 'gray-pale',
                comment: 'Провайдер принял сообщение, итог доставки пока не получен — длинное пояснение переносится',
                createdAt: '06.10.2026',
                stripe: [null, 'red-pale', 'yellow-pale', 'green-pale', null, 'indigo-pale', 'purple-pale', 'gray-pale', null, null][index],
            })),
        };
    },

    computed: {
        // Значения раздела «Валюта и сумма» для строки под примерами.
        amountValues() {
            return {
                formCurrency: this.formCurrency,
                filterCurrency: this.filterCurrency,
                transfer: this.transfer,
                transferChanges: this.transferChanges,
                rubleAmount: this.rubleAmount,
                xofAmount: this.xofAmount,
                plainAmount: this.plainAmount,
                englishAmount: this.englishAmount,
                blockedAmount: this.blockedAmount,
                formAmountFrom: this.formAmountFrom,
                formAmountTo: this.formAmountTo,
                formAmountCurrency: this.formAmountCurrency,
                filterAmountFrom: this.filterAmountFrom,
                filterAmountTo: this.filterAmountTo,
                filterAmountCurrency: this.filterAmountCurrency,
                rubleAmountFrom: this.rubleAmountFrom,
                rubleAmountTo: this.rubleAmountTo,
                searchVendor: this.searchVendor,
                searchFilterVendor: this.searchFilterVendor,
            };
        },

        // Тридцать пунктов: список выше окна, высота ограничена местом до
        // края, и он прокручивается внутри.
        longItems() {
            return Array.from({ length: 30 }, (_, index) => ({ id: `c${index + 1}`, name: `Сертификат ${index + 1}` }));
        },

        // Тридцать пунктов разной длины: каждый третий с городом, каждый
        // пятый длинный. Все начинаются с «Мероприятие», запрос «мер»
        // совпадает со всеми; по запросу «моск» остаются только пункты
        // с городом, и панель сохраняет ширину.
        eventItems() {
            return Array.from({ length: 30 }, (_, index) => {
                const number = index + 1;
                let name = `Мероприятие ${number}`;

                if (number % 3 === 0) {
                    name = `Мероприятие ${number}, Москва`;
                }

                if (number % 5 === 0) {
                    name = `Мероприятие ${number}: выставка в Санкт-Петербурге`;
                }

                return { id: `e${number}`, name };
            });
        },

        // Как кнопка страницы администраторов: основная кнопка — переход,
        // в меню обычный, жёлтый и красный пункты. Длинный пункт показывает
        // одну строку и рост меню. Переходы — по hash: в голом окружении
        // без navigate страница не уходит.
        menuActions() {
            return [
                { label: 'Редактировать', href: '#edit' },
                { label: 'Поменять пароль', href: '#password' },
                { label: 'Отправить письмо с новым паролем на старый и новый адрес', color: 'yellow-pale', onSelect: this.countSelection },
                { label: 'Удалить', color: 'red-pale', onSelect: this.countSelection },
            ];
        },

        // Как строка списка payments: пункт меню открывает красную модалку.
        // По нему видно, где фокус после выбора пункта и после закрытия.
        modalMenuActions() {
            return [
                { label: 'Изменить', href: '#edit' },
                { label: 'Удалить', color: 'red-pale', onSelect: () => { this.dangerousModalIsOpen = true; } },
            ];
        },

        // Как кнопка отправок certificates: основное действие — функция,
        // жёлтое.
        retryActions() {
            return [
                { label: 'Отправить заново', color: 'yellow-pale', onSelect: this.countSelection },
                { label: 'Зафиксировать как неотправленное', onSelect: this.countSelection },
            ];
        },

        // Иконка у основного действия и части пунктов: текст всех пунктов
        // стоит на одной линии.
        iconActions() {
            return [
                { label: 'Добавить ключи', icon: 'plus', href: '#keys' },
                { label: 'Добавить группу', icon: 'plus', onSelect: this.countSelection },
                { label: 'Поменять пароль', href: '#password' },
                { label: 'Удалить', color: 'red-pale', onSelect: this.countSelection },
            ];
        },

        // Яркие цвета и иконки перевода и обмена: на основной кнопке со
        // стрелкой и в пунктах меню.
        solidActions() {
            return [
                { label: 'Перевести', icon: 'bank-transfer', color: 'indigo-solid', onSelect: this.countSelection },
                { label: 'Обменять валюту', icon: 'currency-exchange', color: 'green-solid', onSelect: this.countSelection },
                { label: 'Перевести на другой счёт', icon: 'bank-transfer', color: 'purple-solid', onSelect: this.countSelection },
                { label: 'Обменять по старому курсу', icon: 'currency-exchange', onSelect: this.countSelection },
            ];
        },

        // Красное основное действие и переход в меню.
        deleteActions() {
            return [
                { label: 'Удалить', color: 'red-pale', onSelect: this.countSelection },
                { label: 'Поменять пароль', href: '#password' },
            ];
        },

        // Как меню профиля в шапке проектов: два перехода и выход действием;
        // жёлтый пункт показывает цвет пунктов HamburgerMenu. Переходы —
        // по hash, как у menuActions.
        profileActions() {
            return [
                { label: 'Администраторы', href: '#users' },
                { label: 'Поменять пароль', href: '#password' },
                { label: 'Выйти на всех устройствах', color: 'yellow-pale', onSelect: this.countProfileSelection },
                { label: 'Выйти', onSelect: this.countProfileSelection },
            ];
        },

        tableColumns() {
            return [
                { key: 'phone', label: 'Телефон' },
                { key: 'vendor', label: 'Вендор / Сертификат', secondary: (row) => row.certificate },
                { key: 'amount', label: 'Номинал', align: 'right', muted: true },
                { key: 'cost', label: 'Стоимость', align: 'right' },
                { key: 'status', label: 'Статус' },
                { key: 'comment', label: 'Состояние', wrap: true },
                { key: 'createdAt', label: 'Создан', muted: true },
                { key: 'actions', align: 'right', narrow: true },
            ];
        },

        tableColumnsWithoutCost() {
            return this.tableColumns
                .filter((column) => column.key !== 'actions')
                .map((column) => (column.key === 'cost' ? { ...column, visible: false } : column));
        },
    },

    watch: {
        adminName() {
            this.markAdminName = this.adminName.length === 0;
        },

        adminEmail() {
            this.markAdminEmail = this.adminEmail.length === 0;
        },

        adminPassword() {
            this.markAdminPassword = this.adminPassword.length === 0;
        },
    },

    methods: {
        // Точки у пустых полей формы появляются после попытки создать.
        createAdmin() {
            this.markAdminName = this.adminName.length === 0;
            this.markAdminEmail = this.adminEmail.length === 0;
            this.markAdminPassword = this.adminPassword.length === 0;
        },

        // Скачивание файла сборки playground; missing.csv — ошибка 404.
        downloadSample(name) {
            this.downloadResult = '';
            this.downloadLoading = true;
            downloadFile(name)
                .then(() => { this.downloadResult = `скачан ${name}`; })
                .catch((error) => { this.downloadResult = typeof error.status === 'number' ? `ошибка ${error.status}` : `ошибка: ${error.message}`; })
                .finally(() => { this.downloadLoading = false; });
        },

        // Действие на две секунды — видно часы.
        refreshForTwoSeconds() {
            this.refreshLoading = true;
            setTimeout(() => {
                this.refreshLoading = false;
                this.refreshes++;
            }, 2000);
        },

        // На экране одно уведомление: у всех трёх одно место в углу.
        showNotice(type) {
            this.confirmationNotice = type === 'confirmation' ? 'Письмо отправлено на адрес user@example.com' : '';
            this.warningNotice = type === 'warning' ? 'Заполните все обязательные поля.' : '';
            this.dangerousNotice = type === 'dangerous' ? 'Не удалось отправить письмо на адрес user@example.com' : '';
        },

        countSelection() {
            this.menuSelections++;
        },

        // У меню профиля свой счётчик: по нему видно, что сработало именно оно.
        countProfileSelection() {
            this.profileSelections++;
        },
    },
};
</script>
