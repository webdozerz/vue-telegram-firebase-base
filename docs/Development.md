# Development

Руководство по разработке в проекте.

## Настройка окружения

### Требования

- Node.js >= 22.16.0
- pnpm >= 8.0.0

### Установка зависимостей

```sh
pnpm install
```

### Настройка переменных окружения

Создайте файл `.env.local` в корне проекта со следующими переменными:

```env
# Firebase Configuration
# Получите эти значения из Firebase Console -> Project Settings -> General -> Your apps
VITE_FIREBASE_API_KEY=your-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id

# API Configuration
# Для локальной разработки с Vercel API routes оставьте пустым
VITE_API_BASE_URL=

# API Timeout (в миллисекундах)
VITE_API_TIMEOUT=30000

# Enable credentials для CORS запросов
VITE_ENABLE_CREDENTIALS=true

# Application Info
VITE_APP_TITLE=PPHub
VITE_APP_VERSION=0.0.1
```

## Локальное тестирование

Проект использует Telegram WebApp API для аутентификации. Для локального тестирования без реального Telegram окружения используется мок Telegram WebApp API.

### Способ 1: Передача initData через URL

1. Запустите dev сервер:
```sh
pnpm dev
```

2. Откройте браузер с initData в query параметрах:
```
http://localhost:5173?initData=query_id=AAHz_RMUAAAAAPP9ExStgpMk&user=%7B%22id%22%3A336854515...&auth_date=1766889198&hash=...
```

initData будет автоматически сохранен в localStorage для повторного использования.

### Способ 2: Использование localStorage

1. Откройте консоль браузера (F12)
2. Выполните:
```javascript
localStorage.setItem('telegram_webapp_initdata', 'ваш_initData_raw_здесь')
```
3. Обновите страницу

### Способ 3: Использование готового Firebase токена

Если у вас уже есть валидный Firebase Custom Token, вы можете использовать его напрямую:

1. Откройте консоль браузера (F12)
2. Выполните:
```javascript
localStorage.setItem('firebase_custom_token', 'ваш_firebase_custom_token_здесь')
```
3. Обновите страницу

Приложение автоматически попытается использовать сохраненный токен при следующей загрузке.

### Как получить initData для тестирования

initData можно получить из реального Telegram WebApp:
1. Откройте ваше приложение в Telegram
2. В консоли браузера выполните: `window.Telegram.WebApp.initData`
3. Скопируйте полученное значение

### Отладка

При локальной разработке в консоли браузера будут отображаться логи:
- `[TelegramMock]` - логи мока Telegram WebApp
- `[LocalDevAuth]` - логи локальной аутентификации
- `[Auth]` - логи процесса аутентификации

Если initData не найден, вы увидите подсказку в консоли о том, как его установить.

## Команды разработки

### Запуск dev сервера

```sh
pnpm dev
```

Приложение будет доступно на http://localhost:5173

### Проверка кода

```sh
# Проверка без исправлений
pnpm lint

# Автоматическое исправление
pnpm lint:fix
```

### Форматирование

```sh
pnpm format
```

Форматирует все файлы в `src/` с помощью Prettier.

### Проверка типов

```sh
pnpm type-check
```

Проверяет типы TypeScript во всем проекте.

### Тестирование

```sh
# Запуск unit тестов
pnpm test:unit

# Запуск тестов в watch режиме
pnpm test:unit --watch
```

## Структура проекта

Подробнее см. [Architecture Guide](./Architecture.md).

## Рабочий процесс

### Создание новой страницы

1. Создайте компонент страницы в `src/pages/`:

```vue
<!-- src/pages/example/QExample.vue -->
<template>
  <div class="example-page">
    <h1>Example Page</h1>
  </div>
</template>

<script setup lang="ts">
// Логика страницы
</script>

<style lang="sass" scoped>
@use './QExample'

.example-page
  padding: var(--spacing-md)
</style>
```

2. Создайте файл стилей:

```sass
// src/pages/example/QExample.sass
.example-page
  // Стили страницы
```

3. Добавьте маршрут в `src/router/modules/example.ts`:

```ts
import type { RouteRecordRaw } from 'vue-router'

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

4. Зарегистрируйте маршрут в `src/router/index.ts`:

```ts
import example from './modules/example'

routes: [
  // ...
  ...example,
]
```

### Создание компонента

1. Создайте компонент в `src/shared/ui/`:

```vue
<!-- src/shared/ui/button/UButton.vue -->
<template>
  <button class="u-button" @click="handleClick">
    <slot />
  </button>
</template>

<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary'
}>()

const emit = defineEmits<{
  click: []
}>()

const handleClick = () => {
  emit('click')
}
</script>

<style lang="sass" scoped>
@use './UButton'

.u-button
  padding: var(--button-padding-y-md) var(--button-padding-x-md)
  border-radius: var(--border-radius-base)
</style>
```

2. Создайте файл стилей:

```sass
// src/shared/ui/button/UButton.sass
.u-button
  // Стили кнопки
```

### Создание store

1. Создайте store в `src/stores/modules/`:

```ts
// src/stores/modules/example/index.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useExampleStore = defineStore('example', () => {
  const count = ref(0)
  
  const doubleCount = computed(() => count.value * 2)
  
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

2. Экспортируйте store в `src/stores/index.ts`:

```ts
export { useExampleStore } from './modules/example'
```

### Создание API сервиса

1. Создайте типы в `src/api/services/example/types.ts`:

```ts
export interface IExample {
  id: string
  name: string
}
```

2. Создайте сервис в `src/api/services/example/index.ts`:

```ts
import type { IExample } from './types'
import { DefaultAPI } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

const { get, post } = apiWrapper(DefaultAPI)

const Example = {
  getExamples(): Promise<IExample[]> {
    return get('examples')
  },
  
  createExample(data: Partial<IExample>): Promise<IExample> {
    return post('examples', data)
  },
}

export default Example
```

3. Экспортируйте сервис в `src/api/index.ts`:

```ts
export { default as ExampleAPI } from './services/example'
```

## Git workflow

### Формат коммитов

Используйте Conventional Commits:

```
feat: добавлена новая функциональность
fix: исправление бага
docs: обновление документации
style: форматирование кода
refactor: рефакторинг кода
perf: улучшение производительности
test: добавление тестов
build: изменения в сборке
ci: изменения в CI/CD
chore: рутинные задачи
```

### Pre-commit hooks

Husky автоматически запускает:
- ESLint для проверки кода
- Prettier для форматирования
- lint-staged для проверки измененных файлов

## Отладка

### Vue DevTools

Установите [Vue DevTools](https://devtools.vuejs.org/) для отладки Vue компонентов.

### TypeScript

Используйте `pnpm type-check` для проверки типов перед коммитом.

### Логирование

В development режиме API запросы автоматически логируются в консоль.

## Best Practices

1. **Типизация** - типизируйте все данные и функции
2. **Компоненты** - создавайте переиспользуемые компоненты
3. **Composables** - выносите логику в composables
4. **Стили** - используйте CSS переменные и BEM методологию
5. **Коммиты** - следуйте Conventional Commits
6. **Тесты** - пишите тесты для критичной логики
7. **Документация** - документируйте сложную логику

## Troubleshooting

### Проблемы с типами

```sh
# Очистка кэша TypeScript
rm -rf node_modules/.cache
rm tsconfig.tsbuildinfo
pnpm type-check
```

### Проблемы с зависимостями

```sh
# Очистка и переустановка
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Проблемы с ESLint

```sh
# Автоматическое исправление
pnpm lint:fix
```

## Связанные разделы

- [Getting Started](./Getting-Started.md) - Быстрый старт
- [Architecture](./Architecture.md) - Структура проекта
- [Components](./Components.md) - Создание компонентов
- [Routing](./Routing.md) - Настройка маршрутов

