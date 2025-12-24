# Architecture

Описание архитектуры проекта, структуры директорий и архитектурных паттернов.

## Структура проекта

```
starter-kit-vue/
├── src/
│   ├── api/              # API клиенты и сервисы
│   ├── config/           # Конфигурация приложения
│   ├── directives/       # Кастомные директивы Vue
│   ├── layouts/          # Layout компоненты
│   ├── locales/          # Файлы переводов i18n
│   ├── pages/            # Страницы приложения
│   ├── plugins/           # Плагины Vue (i18n, PrimeVue, vee-validate)
│   ├── router/           # Конфигурация роутера
│   ├── shared/           # Общие компоненты, утилиты, composables
│   ├── stores/           # Pinia stores
│   ├── styles/           # Глобальные стили
│   ├── types/            # TypeScript типы
│   └── validations/      # Схемы валидации
├── public/               # Статические файлы
├── docs/                 # Документация
└── ...
```

## Основные директории

### `src/api/`

API клиенты и сервисы для работы с бэкендом.

```
api/
├── index.ts              # Экспорт API инстансов
└── services/            # API сервисы по модулям
    ├── main/
    │   ├── index.ts     # Методы API
    │   └── types.ts     # Типы для API
    ├── users/
    │   ├── index.ts     # Методы API пользователей
    │   └── types.ts     # Типы для API пользователей
    └── posts/
        ├── index.ts     # Методы API постов
        └── types.ts     # Типы для API постов
```

**Паттерн:** Каждый модуль имеет свой сервис с методами API и отдельный файл типов.

Подробнее см. [API Guide](./API.md).

### `src/shared/`

Общие компоненты, утилиты и composables, используемые по всему приложению.

```
shared/
├── composables/         # Vue composables
│   ├── useI18n.ts
│   ├── useToast.ts
│   ├── useBreakpoints.ts
│   └── useValidationSchema.ts
├── constants/           # Константы приложения
│   ├── types.ts         # Типы для констант
│   ├── index.ts
│   ├── date.ts
│   └── messages.ts
├── types/               # Общие типы приложения
│   ├── common.ts
│   ├── components.ts
│   ├── api.ts
│   └── index.ts
├── ui/                  # UI компоненты
│   └── input/
│       ├── types.ts
│       ├── UInput.vue
│       ├── UInput.sass
│       └── UPasswordHelp.vue
└── utils/               # Утилиты
    ├── api-wrapper/
    │   └── apiWrapper.ts
    ├── debounce/
    │   └── debounce.ts
    ├── deep-clone/
    │   ├── deepClone.ts
    │   └── types.ts
    └── ...
```

**Паттерн:** Все общие элементы вынесены в `shared` для переиспользования. Каждый модуль может иметь свой файл `types.ts` для типизации.

### `src/pages/`

Страницы приложения. Каждая страница может быть простым компонентом или сложным модулем с подстраницами.

**Простая страница:**

```
pages/
├── auth/
│   ├── QAuth.vue
│   └── QAuth.sass
├── home/
│   ├── QHome.vue
│   └── QHome.sass
└── types.ts             # Типы для страниц
```

**Сложная страница с подстраницами:**

```
pages/
└── users/               # Модуль пользователей
    ├── composables/     # Локальные composables модуля
    │   ├── useUsers.ts
    │   └── types.ts
    ├── create/          # Страница создания
    │   ├── CreateUser.vue
    │   ├── CreateUser.sass
    │   └── types.ts
    ├── detail/          # Страница детального просмотра
    │   ├── UserDetail.vue
    │   ├── UserDetail.sass
    │   └── types.ts
    ├── edit/            # Страница редактирования
    │   ├── EditUser.vue
    │   ├── EditUser.sass
    │   └── types.ts
    ├── ui/              # UI компоненты модуля
    │   ├── UserCard.vue
    │   ├── UserCard.sass
    │   └── types.ts
    ├── QUsers.vue       # Главная страница модуля
    ├── QUsers.sass
    └── types.ts         # Типы для модуля пользователей
```

**Паттерн:** 
- Префикс `Q` для компонентов страниц, отдельный файл стилей
- Для сложных модулей используется структура с подпапками: `composables/`, `create/`, `detail/`, `edit/`, `ui/`
- Каждый подмодуль может иметь свой `types.ts` для типизации

### `src/router/`

Модульная структура роутера с типизацией.

```
router/
├── index.ts             # Главный роутер
├── types.ts             # Типы для роутинга
├── middlewares/         # Middleware для роутера
│   ├── auth.ts
│   └── types.ts         # Типы для middleware
└── modules/             # Модули маршрутов
    ├── auth.ts
    ├── home.ts
    ├── users.ts
    └── posts.ts
```

**Паттерн:** Каждый модуль экспортирует массив маршрутов. Типы вынесены в отдельные файлы для переиспользования.

Подробнее см. [Routing Guide](./Routing.md).

### `src/stores/`

Pinia stores для управления состоянием с типизацией.

```
stores/
├── index.ts             # Экспорт stores
└── modules/             # Модули stores
    ├── auth/
    │   ├── index.ts
    │   └── types.ts
    ├── users/
    │   ├── index.ts
    │   └── types.ts
    ├── posts/
    │   ├── index.ts
    │   └── types.ts
    └── modal/
```

**Паттерн:** Composition API синтаксис для stores. Каждый модуль имеет свой файл `types.ts` для типизации состояния, геттеров и действий.

Подробнее см. [State Management Guide](./State-Management.md).

### `src/directives/`

Кастомные директивы Vue с типизацией.

```
directives/
├── fade/
│   ├── vFade.ts
│   └── types.ts          # Типы для vFade
├── focus/
│   └── vFocus.ts
└── index.ts             # Экспорт директив
```

**Паттерн:** Каждая директива имеет свой файл с реализацией. Типы вынесены в отдельный `types.ts` для сложных директив.

Подробнее см. [Directives Guide](./Directives.md).

### `src/layouts/`

Шаблоны страниц (Layout компоненты).

```
layouts/
├── types.ts             # Типы для layouts
├── LayoutGuest.vue
├── LayoutGuest.sass
├── LayoutMain.vue
└── LayoutMain.sass
```

**Паттерн:** Каждый layout имеет свой компонент и файл стилей. Общие типы вынесены в `types.ts`.

### `src/plugins/`

Плагины Vue и их конфигурация.

```
plugins/
├── i18n/                # Vue I18n
│   ├── config.ts
│   └── index.ts
├── primevue/            # PrimeVue
│   ├── primevue.config.ts
│   └── primevue.ts
└── vee-validate/        # Vee-Validate
    └── index.ts
```

## Архитектурные паттерны

### Composition API

Проект использует Composition API Vue 3 для всех компонентов:

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'

const count = ref(0)
const doubled = computed(() => count.value * 2)
</script>
```

### Auto-imports

Используется `unplugin-auto-import` для автоматического импорта:

- Vue composables (`ref`, `computed`, `watch`, etc.)
- Vue Router (`useRouter`, `useRoute`)
- Pinia (`defineStore`, `storeToRefs`)

### Component Auto-import

`unplugin-vue-components` автоматически импортирует компоненты из:
- `src/shared/ui/`
- `src/pages/`
- `src/layouts/`
- PrimeVue компоненты

### TypeScript

Строгая типизация во всем проекте:
- Строгий режим TypeScript
- Типы для всех API запросов
- Типизированные схемы валидации
- Типы для компонентов, stores, роутов и директив

**Паттерн типизации:**
- Интерфейсы: префикс `I` + PascalCase (`IUser`, `IApiResponse`)
- Типы: суффикс `T` + PascalCase (`TUser`, `TStatus`)
- Каждый модуль может иметь свой `types.ts` файл
- Общие типы вынесены в `src/shared/types/`

Подробнее см. [Naming Guide](./Naming.md).

### Модульная структура

Каждая функциональность организована в модули:
- Роутинг по модулям
- Stores по модулям
- API сервисы по модулям

## Стилизация

### Sass структура

```
styles/
├── _variables.sass      # Переменные
├── _mixins.sass        # Миксины
├── base/               # Базовые стили
│   ├── _reset.sass
│   ├── _typography.sass
│   └── base.sass
└── styles.sass         # Главный файл
```

**Паттерн:** Переменные и миксины доступны глобально через `@use`.

Подробнее см. [Styling Guide](./Styling.md).

## Best Practices

### Организация кода

1. **Один файл - одна ответственность**
2. **Модульная структура** - группировка по функциональности
3. **Переиспользование** - общие элементы в `shared/`
4. **Типизация** - типы для всех данных

### Именование

- Компоненты страниц: `Q{Name}.vue`
- UI компоненты: `U{Name}.vue`
- Layout компоненты: `Layout{Name}.vue`
- Stores: `use{Name}Store`
- Composables: `use{Name}`

### Импорты

Используйте алиас `@/` для импортов из `src/`:

```ts
import { useAuthStore } from '@/stores'
import UInput from '@/shared/ui/input/UInput.vue'
```

## Детальная структура проекта

Ниже представлена полная структура проекта с примерами организации файлов:

```
src/
├── api/                        # API клиенты и сервисы
│   ├── services/
│   │   ├── users/
│   │   │   ├── types.ts        # Типы для API пользователей
│   │   │   └── index.ts
│   │   └── posts/
│   │       ├── types.ts        # Типы для API постов
│   │       └── index.ts
│   └── index.ts                # Настроенный экземпляр xior с типизацией
│
├── directives/                 # Кастомные директивы Vue
│   ├── fade/
│   │   ├── vFade.ts
│   │   └── types.ts            # Типы для vFade
│   ├── focus/
│   │   └── vFocus.ts
│   └── index.ts
│
├── layouts/                    # Шаблоны страниц
│   ├── types.ts
│   ├── LayoutGuest.vue
│   ├── LayoutGuest.sass
│   ├── LayoutMain.vue
│   └── LayoutMain.sass
│
├── pages/                      # Страницы проекта
│   ├── auth/
│   │   ├── QAuth.vue
│   │   └── QAuth.sass
│   ├── users/                  # Пример сложного модуля
│   │   ├── composables/
│   │   │   ├── useUsers.ts
│   │   │   └── types.ts
│   │   ├── create/
│   │   │   ├── CreateUser.vue
│   │   │   ├── CreateUser.sass
│   │   │   └── types.ts
│   │   ├── detail/
│   │   │   ├── UserDetail.vue
│   │   │   ├── UserDetail.sass
│   │   │   └── types.ts
│   │   ├── edit/
│   │   │   ├── EditUser.vue
│   │   │   ├── EditUser.sass
│   │   │   └── types.ts
│   │   ├── ui/
│   │   │   ├── UserCard.vue
│   │   │   ├── UserCard.sass
│   │   │   └── types.ts
│   │   ├── QUsers.vue
│   │   ├── QUsers.sass
│   │   └── types.ts
│   └── types.ts                # Общие типы для страниц
│
├── router/                     # Роутер с типизацией
│   ├── types.ts                # Типы для роутинга
│   ├── middlewares/
│   │   ├── auth.ts
│   │   └── types.ts
│   ├── modules/
│   │   ├── auth.ts
│   │   ├── users.ts
│   │   └── posts.ts
│   └── index.ts
│
├── stores/                      # Pinia stores с типизацией
│   ├── modules/
│   │   ├── users/
│   │   │   ├── index.ts
│   │   │   └── types.ts
│   │   └── posts/
│   │       ├── index.ts
│   │       └── types.ts
│   └── index.ts
│
├── shared/                      # Переиспользуемые ресурсы
│   ├── types/                  # Общие типы приложения
│   │   ├── common.ts
│   │   ├── components.ts
│   │   ├── api.ts
│   │   └── index.ts
│   ├── composables/
│   │   ├── useI18n.ts
│   │   ├── useToast.ts
│   │   ├── useBreakpoints.ts
│   │   └── useValidationSchema.ts
│   ├── constants/
│   │   ├── types.ts            # Типы для констант
│   │   ├── index.ts
│   │   ├── date.ts
│   │   └── messages.ts
│   ├── ui/
│   │   └── input/
│   │       ├── types.ts
│   │       ├── UInput.vue
│   │       ├── UInput.sass
│   │       └── UPasswordHelp.vue
│   └── utils/
│       ├── api-wrapper/
│       │   └── apiWrapper.ts
│       ├── debounce/
│       │   └── debounce.ts
│       └── deep-clone/
│           ├── deepClone.ts
│           └── types.ts
│
└── styles/                      # Глобальные стили
    ├── _variables.sass
    ├── _mixins.sass
    ├── base/
    │   ├── _reset.sass
    │   ├── _typography.sass
    │   └── base.sass
    └── styles.sass
```

## Связанные разделы

- [Getting Started](./Getting-Started.md) - Быстрый старт
- [Routing](./Routing.md) - Роутинг
- [State Management](./State-Management.md) - Управление состоянием
- [Components](./Components.md) - Компоненты
- [Styling](./Styling.md) - Стилизация
- [Naming](./Naming.md) - Соглашения по именованию

