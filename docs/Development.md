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

