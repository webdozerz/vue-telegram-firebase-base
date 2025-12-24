# Routing

Руководство по настройке и использованию роутинга в проекте.

## Обзор

Проект использует Vue Router 4 с модульной структурой маршрутов и middleware для защиты страниц.

## Структура роутера

```
router/
├── index.ts             # Главный роутер
├── middlewares/         # Middleware функции
│   └── auth.ts          # Middleware авторизации
└── modules/             # Модули маршрутов
    ├── auth.ts          # Маршруты авторизации
    ├── home.ts          # Маршруты главной страницы
    ├── design-system.ts # Маршруты дизайн-системы
    └── validation-example.ts
```

## Создание маршрута

### 1. Создание модуля маршрута

Создайте файл в `src/router/modules/`:

```ts
// src/router/modules/example.ts
import type { RouteRecordRaw } from 'vue-router'
import { ROUTE_PATH_DEFAULT } from '@/shared/constants/routes'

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

### 2. Регистрация модуля

Добавьте модуль в `src/router/index.ts`:

```ts
import example from './modules/example'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL || ROUTE_PATH_DEFAULT),
  routes: [
    ...auth,
    ...home,
    ...example, // Добавьте ваш модуль
    // ...
  ],
})
```

## Мета-данные маршрута

### `meta.layout`

Определяет layout для страницы:

- `LayoutMain` - основной layout (для авторизованных пользователей)
- `LayoutGuest` - гостевой layout (для неавторизованных)

```ts
{
  path: '/dashboard',
  meta: {
    layout: 'LayoutMain',
  },
}
```

### `meta.auth`

Определяет требование авторизации:

- `true` - требуется авторизация
- `false` - не требуется авторизация

```ts
{
  path: '/profile',
  meta: {
    auth: true,
  },
}
```

## Middleware

### Auth Middleware

Автоматически проверяет авторизацию пользователя перед переходом на защищенные маршруты.

**Логика:**
- Если маршрут требует авторизации (`meta.auth === true`) и пользователь не авторизован → редирект на `/auth`
- Если пользователь авторизован и пытается зайти на `/auth` → редирект на главную

**Использование:**

Middleware уже подключен в `src/router/index.ts`:

```ts
router.beforeEach(authMiddleware)
```

### Создание собственного middleware

```ts
// src/router/middlewares/custom.ts
import type { NavigationGuard } from 'vue-router'

export const customMiddleware: NavigationGuard = (to, from, next) => {
  // Ваша логика
  if (someCondition) {
    return next({ path: '/some-path' })
  }
  next()
}
```

Подключение:

```ts
import { customMiddleware } from './middlewares/custom'

router.beforeEach(customMiddleware)
```

## Константы маршрутов

Используйте константы из `src/shared/constants/routes.ts`:

```ts
import { ROUTE_PATH_DEFAULT, ROUTE_PATH_AUTH } from '@/shared/constants/routes'
```

## Динамические маршруты

### Параметры маршрута

```ts
{
  path: '/user/:id',
  name: 'User',
  component: () => import('@/pages/user/QUser.vue'),
  meta: {
    layout: 'LayoutMain',
    auth: true,
  },
}
```

Использование в компоненте:

```vue
<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
const userId = route.params.id
</script>
```

### Query параметры

```ts
// Переход с query параметрами
router.push({ path: '/search', query: { q: 'vue' } })
```

```vue
<script setup lang="ts">
const route = useRoute()
const query = route.query.q
</script>
```

## Навигация

### Программная навигация

```vue
<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

// Переход на маршрут
router.push('/dashboard')

// Переход с параметрами
router.push({ name: 'User', params: { id: '123' } })

// Переход назад
router.back()

// Переход вперед
router.forward()
</script>
```

### Навигация в шаблоне

```vue
<template>
  <RouterLink to="/dashboard">Dashboard</RouterLink>
  <RouterLink :to="{ name: 'User', params: { id: '123' } }">User</RouterLink>
</template>
```

## Fallback маршрут

Все неизвестные маршруты перенаправляются на главную:

```ts
{
  path: '/:pathMatch(.*)*',
  redirect: ROUTE_PATH_DEFAULT,
}
```

## Best Practices

1. **Используйте константы** для путей маршрутов
2. **Модульная структура** - один модуль на функциональность
3. **Lazy loading** - используйте динамический импорт для компонентов
4. **Мета-данные** - используйте `meta` для конфигурации маршрута
5. **Типизация** - используйте `RouteRecordRaw` для типизации маршрутов

## Примеры

### Полный пример модуля

```ts
// src/router/modules/products.ts
import type { RouteRecordRaw } from 'vue-router'

const products: RouteRecordRaw[] = [
  {
    path: '/products',
    name: 'Products',
    component: () => import('@/pages/products/QProducts.vue'),
    meta: {
      layout: 'LayoutMain',
      auth: true,
    },
  },
  {
    path: '/products/:id',
    name: 'ProductDetail',
    component: () => import('@/pages/products/QProductDetail.vue'),
    meta: {
      layout: 'LayoutMain',
      auth: true,
    },
  },
]

export default products
```

## Связанные разделы

- [Architecture](./Architecture.md) - Структура проекта
- [State Management](./State-Management.md) - Управление состоянием (для auth store)
- [Components](./Components.md) - Компоненты страниц

