# State Management

Руководство по работе с Pinia stores для управления состоянием приложения.

## Обзор

Проект использует Pinia для управления состоянием. Все stores используют Composition API синтаксис.

## Структура stores

```
stores/
├── index.ts             # Экспорт всех stores
└── modules/             # Модули stores
    ├── auth/
    │   ├── index.ts     # Store логика
    │   └── types.ts     # Типы для store
    └── modal/
```

## Создание store

### Базовый пример

```ts
// src/stores/modules/example/index.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useExampleStore = defineStore('example', () => {
  // State
  const count = ref(0)
  const name = ref('')

  // Getters
  const doubleCount = computed(() => count.value * 2)
  const isNameEmpty = computed(() => name.value.length === 0)

  // Actions
  function increment() {
    count.value++
  }

  function setName(newName: string) {
    name.value = newName
  }

  function reset() {
    count.value = 0
    name.value = ''
  }

  return {
    // State
    count,
    name,
    // Getters
    doubleCount,
    isNameEmpty,
    // Actions
    increment,
    setName,
    reset,
  }
})
```

### Использование store

```vue
<script setup lang="ts">
import { useExampleStore } from '@/stores'

const exampleStore = useExampleStore()

// Использование state
console.log(exampleStore.count)

// Использование getters
console.log(exampleStore.doubleCount)

// Вызов actions
exampleStore.increment()
exampleStore.setName('New Name')
</script>
```

## Auth Store

Пример store для авторизации:

```ts
// src/stores/modules/auth/index.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // State
  const isAuthenticated = ref(false)
  const user = ref<User | null>(null)

  // Getters
  const isAuth = computed(() => isAuthenticated.value)
  const userName = computed(() => user.value?.name || '')

  // Actions
  function login(token: string) {
    isAuthenticated.value = true
    localStorage.setItem('authToken', token)
    // Загрузка данных пользователя
  }

  function logout() {
    isAuthenticated.value = false
    user.value = null
    localStorage.removeItem('authToken')
  }

  function checkAuth() {
    const token = localStorage.getItem('authToken')
    isAuthenticated.value = !!token
    if (token) {
      // Загрузка данных пользователя
    }
  }

  return {
    // State
    isAuthenticated,
    user,
    // Getters
    isAuth,
    userName,
    // Actions
    login,
    logout,
    checkAuth,
  }
})
```

## Типизация stores

### Создание типов

```ts
// src/stores/modules/example/types.ts
export interface ExampleState {
  count: number
  name: string
}

export interface ExampleUser {
  id: string
  name: string
  email: string
}
```

### Использование типов в store

```ts
import type { ExampleState, ExampleUser } from './types'

export const useExampleStore = defineStore('example', () => {
  const state = ref<ExampleState>({
    count: 0,
    name: '',
  })

  const users = ref<ExampleUser[]>([])

  // ...
})
```

## Экспорт stores

Все stores экспортируются через `src/stores/index.ts`:

```ts
// src/stores/index.ts
export { useAuthStore } from './modules/auth'
export { useExampleStore } from './modules/example'

// Helper для использования всех stores
export function useStore() {
  return {
    auth: useAuthStore(),
    example: useExampleStore(),
  }
}
```

Использование:

```ts
import { useStore } from '@/stores'

const { auth, example } = useStore()
```

## Реактивность

### В компонентах

Pinia автоматически делает stores реактивными:

```vue
<script setup lang="ts">
import { useAuthStore } from '@/stores'

const authStore = useAuthStore()

// Автоматически обновляется при изменении
watch(() => authStore.isAuth, (isAuth) => {
  console.log('Auth status changed:', isAuth)
})
</script>
```

### Вне компонентов

Для использования store вне компонента используйте `storeToRefs`:

```ts
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores'

const authStore = useAuthStore()
const { isAuth, user } = storeToRefs(authStore)

// Теперь isAuth и user реактивны
```

## Асинхронные actions

```ts
export const useExampleStore = defineStore('example', () => {
  const data = ref(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchData() {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/data')
      data.value = response.data
    } catch (err) {
      error.value = err.message
    } finally {
      loading.value = false
    }
  }

  return {
    data,
    loading,
    error,
    fetchData,
  }
})
```

## Best Practices

1. **Composition API синтаксис** - используйте для всех stores
2. **Типизация** - типизируйте state и actions
3. **Модульность** - один store на функциональность
4. **Разделение** - state, getters, actions четко разделены
5. **Именование** - используйте префикс `use` и суффикс `Store`

## Примеры использования

### В компоненте

```vue
<template>
  <div>
    <p v-if="authStore.isAuth">Привет, {{ authStore.userName }}!</p>
    <button @click="authStore.logout">Выйти</button>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores'

const authStore = useAuthStore()
</script>
```

### С TanStack Query

```ts
import { useQuery } from '@tanstack/vue-query'
import { useExampleStore } from '@/stores'

const exampleStore = useExampleStore()

const { data, isLoading } = useQuery({
  queryKey: ['example'],
  queryFn: async () => {
    const result = await exampleStore.fetchData()
    return result
  },
})
```

## Связанные разделы

- [Architecture](./Architecture.md) - Структура проекта
- [Routing](./Routing.md) - Использование auth store в middleware
- [API](./API.md) - Интеграция с API

