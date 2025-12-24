# Vue 3 Starter Kit - Cursor Rules

Этот файл содержит правила и соглашения проекта для Cursor AI ассистента.

## Технологический стек

- **Vue 3** - Composition API с `<script setup>`
- **TypeScript** - строгая типизация
- **Vite** - сборщик
- **PrimeVue** - UI библиотека
- **Pinia** - state management
- **Vue Router** - роутинг
- **Vue I18n** - интернационализация
- **Vee-Validate + Yup** - валидация форм
- **TanStack Query** - управление состоянием сервера
- **Xior** - HTTP клиент
- **Sass** - стилизация

## Структура проекта

```
src/
├── api/              # API клиенты и сервисы
├── config/           # Конфигурация приложения
├── directives/       # Кастомные директивы Vue
├── layouts/          # Layout компоненты
├── locales/          # Файлы переводов i18n
├── pages/            # Страницы приложения
├── plugins/          # Плагины Vue
├── router/           # Конфигурация роутера
├── shared/           # Общие компоненты, утилиты, composables
├── stores/           # Pinia stores
├── styles/           # Глобальные стили
├── types/            # TypeScript типы
└── validations/      # Схемы валидации
```

## Именование

### Компоненты

- **Страницы (Q)**: `Q{Name}.vue` (например, `QHome.vue`, `QAuth.vue`)
- **UI компоненты (U)**: `U{Name}.vue` (например, `UInput.vue`, `UButton.vue`)
- **Layout компоненты**: `Layout{Name}.vue` (например, `LayoutMain.vue`, `LayoutGuest.vue`)
- **Дочерние компоненты**: `{ParentName}{ChildName}.vue` (например, `QDashboardChild.vue`)

### Файлы

- Все имена файлов используют **PascalCase** для компонентов
- TypeScript файлы используют соответствующие соглашения

### Переменные

- **Булевые**: префикс `is`, `has`, `can`, `should` (например, `isLoading`, `hasPermission`)
- **Обычные**: **camelCase** (например, `userName`, `selectedItems`)
- **Константы**: **SCREAMING_SNAKE_CASE** (например, `API_BASE_URL`, `MAX_RETRY_COUNT`)
- **События**: префикс `on` + camelCase (например, `onUserClick`, `onFormSubmit`)

### Функции и методы

- Используется **camelCase**
- Название должно быть глаголом (например, `getUserData()`, `handleClick()`, `validateForm()`)

### TypeScript типы

- **Интерфейсы**: префикс `I` + PascalCase (например, `IUser`, `IApiResponse`)
- **Типы**: суффикс `T` + PascalCase (например, `TUser`, `TStatus`)
- **Енумы**: PascalCase для имени, SCREAMING_SNAKE_CASE для значений

### Composables

- Префикс `use` + camelCase (например, `useAuth()`, `useToast()`)

### Stores

- Суффикс `Store` + camelCase (например, `useAuthStore`, `useUserStore`)

### Роуты

- **URL пути**: **kebab-case** (например, `/user-profile`, `/product-details`)
- **Имена роутов**: **camelCase** (например, `userProfile`, `productDetails`)
- **Параметры маршрута**: **camelCase** (например, `userId`, `orderId`)

### CSS классы

- Используется **BEM методология** с **kebab-case**
- Блок: `.card`
- Элемент: `.card__title`
- Модификатор: `.card_large`
- Состояние: `.card.is-loading`

## Компоненты Vue

### Структура компонента

```vue
<template>
  <!-- Шаблон -->
</template>

<script setup lang="ts">
// Логика компонента
</script>

<style lang="sass" scoped>
@use './ComponentName'

// Стили
</style>
```

### Правила

1. Всегда используйте `<script setup lang="ts">`
2. Типизируйте все props и emits
3. Используйте `scoped` для изоляции стилей
4. Создавайте отдельный `.sass` файл для стилей компонента
5. Используйте auto-import (не импортируйте Vue composables явно)

### Props и Emits

```typescript
// Props
defineProps<{
  title: string
  description?: string
}>()

// Emits
const emit = defineEmits<{
  click: [value: string]
  update: [id: number]
}>()
```

## Стилизация

### Sass структура

- Используйте CSS переменные из `src/styles/_variables.sass`
- Используйте миксины из `src/styles/_mixins.sass`
- Используйте BEM методологию

### Единицы измерения

- **rem**: для spacing, typography, component sizes, containers
- **px**: для breakpoints, borders, border-radius, icons, тонких линий

### CSS переменные

Используйте переменные вместо хардкода:
- `var(--spacing-md)` вместо `1rem`
- `var(--color-primary)` вместо `#42b983`
- `var(--font-size-lg)` вместо `1.125rem`

## API

### Структура сервиса

```typescript
// src/api/services/example/types.ts
export interface IExample {
  id: string
  name: string
}

// src/api/services/example/index.ts
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'
import { DefaultAPI } from '@/api'

const { get, post, put, delete: del } = apiWrapper(DefaultAPI)

const Example = {
  getExamples(): Promise<IExample[]> {
    return get('examples')
  },
  createExample(data: ICreateExample): Promise<IExample> {
    return post('examples', data)
  },
}

export default Example
```

### TanStack Query

Используйте TanStack Query для управления состоянием сервера:

```typescript
const { data, isLoading } = useQuery({
  queryKey: ['examples'],
  queryFn: () => ExampleAPI.getExamples(),
  staleTime: 2 * 60 * 1000, // 2 минуты
  gcTime: 10 * 60 * 1000, // 10 минут
})
```

### Стратегии кеширования

- **НЕ КЕШИРОВАТЬ**: токены, платежи, критичная безопасность (`staleTime: 0`, `gcTime: 0`)
- **Короткое (30 сек - 1 мин)**: профиль пользователя, корзина, баланс
- **Среднее (1-5 мин)**: каталог товаров, новости, комментарии
- **Долгое (5-15 мин)**: справочники, категории, настройки
- **Максимальное (до перезагрузки)**: страны, валюты, языки, таймзоны
- **Polling (3-10 сек)**: чаты, уведомления, статусы заказов

## Роутинг

### Структура маршрута

```typescript
// src/router/modules/example.ts
const example: RouteRecordRaw[] = [
  {
    path: '/example',
    name: 'Example',
    component: () => import('@/pages/example/QExample.vue'),
    meta: {
      layout: 'LayoutMain',
      auth: true,
    },
  },
]

export default example
```

### Мета-данные

- `meta.layout`: `'LayoutMain'` или `'LayoutGuest'`
- `meta.auth`: `true` или `false`

## State Management (Pinia)

### Структура store

```typescript
// src/stores/modules/example/index.ts
export const useExampleStore = defineStore('example', () => {
  // State
  const count = ref(0)
  
  // Getters
  const doubleCount = computed(() => count.value * 2)
  
  // Actions
  function increment() {
    count.value++
  }
  
  return {
    count,
    doubleCount,
    increment,
  }
})
```

### Правила

1. Используйте Composition API синтаксис
2. Создавайте отдельный `types.ts` для типов store
3. Группируйте state, getters и actions

## Валидация

### Создание схемы

```typescript
// src/validations/schemas/example.ts
export function createExampleSchema(getMessage: ValidationMessageGetter) {
  const commonSchemas = createCommonSchemas(getMessage)
  
  return yup.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
  })
}
```

### Использование

```typescript
const { form } = useValidationForm(createExampleSchema, {
  initialValues: {
    email: '',
    password: '',
  },
})
```

## TypeScript

### Типизация

- Всегда типизируйте props, emits, функции, переменные
- Используйте интерфейсы (префикс `I`) для объектов
- Используйте типы (суффикс `T`) для union типов и сложных типов
- Создавайте отдельный `types.ts` файл для каждого модуля

### Импорты

Используйте алиас `@/` для импортов из `src/`:

```typescript
import { useAuthStore } from '@/stores'
import UInput from '@/shared/ui/input/UInput.vue'
import { ExampleAPI } from '@/api'
```

## Best Practices

### Организация кода

1. **Один файл - одна ответственность**
2. **Модульная структура** - группировка по функциональности
3. **Переиспользование** - общие элементы в `shared/`
4. **Типизация** - типы для всех данных

### Компоненты

1. Используйте Composition API с `<script setup>`
2. Типизируйте все props и emits
3. Используйте scoped стили
4. Создавайте отдельный файл стилей
5. Следуйте правилам именования (U, Q, Layout)

### API

1. Используйте TanStack Query для запросов
2. Правильно настраивайте кеширование
3. Инвалидируйте кеш после мутаций
4. Используйте типизированные API сервисы

### Стилизация

1. Используйте CSS переменные
2. Следуйте BEM методологии
3. Используйте `rem` для spacing и typography
4. Используйте `px` для borders и тонких линий

### Роутинг

1. Используйте модульную структуру маршрутов
2. Указывайте `meta.layout` и `meta.auth`
3. Используйте kebab-case для путей
4. Используйте camelCase для имен роутов

### Stores

1. Используйте Composition API синтаксис
2. Создавайте типы в отдельном файле
3. Группируйте state, getters и actions

## Auto-imports

Следующие элементы автоматически импортируются (не нужно импортировать явно):

- Vue composables: `ref`, `computed`, `watch`, `onMounted`, etc.
- Vue Router: `useRouter`, `useRoute`
- Pinia: `defineStore`, `storeToRefs`
- Компоненты из `src/shared/ui/`, `src/pages/`, `src/layouts/`
- PrimeVue компоненты

## Важные замечания

1. **Всегда используйте TypeScript** - типизируйте все
2. **Следуйте структуре проекта** - размещайте файлы в правильных директориях
3. **Используйте соглашения по именованию** - это критично для консистентности
4. **Используйте CSS переменные** - не хардкодьте значения
5. **Используйте TanStack Query** - для всех API запросов
6. **Создавайте типы** - для каждого модуля создавайте `types.ts`
7. **Используйте composables** - выносите логику в переиспользуемые функции

## Документация

Полная документация доступна в директории `docs/`:
- `docs/Architecture.md` - структура проекта
- `docs/Naming.md` - соглашения по именованию
- `docs/Components.md` - работа с компонентами
- `docs/Styling.md` - стилизация
- `docs/API.md` - работа с API
- `docs/Routing.md` - роутинг
- `docs/State-Management.md` - управление состоянием
- `docs/Validation.md` - валидация форм

