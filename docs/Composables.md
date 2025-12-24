# Composables

Руководство по использованию composables в проекте.

## Обзор

Composables - это переиспользуемые функции, использующие Composition API Vue 3. Все composables находятся в `src/shared/composables/`.

## Доступные composables

### useI18n

Работа с интернационализацией.

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'

const { 
  t, 
  locale, 
  setLocale, 
  toggleLocale,
  formatDate,
  formatCurrency 
} = useI18n()

// Перевод текста
const message = t('common.welcome')

// Форматирование даты
const date = formatDate(new Date(), 'long')

// Форматирование валюты
const price = formatCurrency(1234.56, 'USD')
</script>
```

Подробнее: [Internationalization Guide](./Internationalization.md)

### useToast

Показ уведомлений Toast.

```vue
<script setup lang="ts">
import { useToast } from '@/shared/composables'

const { showSuccess, showError, showInfo, showWarn } = useToast()

const handleSuccess = () => {
  showSuccess('Operation completed successfully')
}

const handleError = () => {
  showError('An error occurred')
}

const handleInfo = () => {
  showInfo('Information message')
}

const handleWarn = () => {
  showWarn('Warning message')
}
</script>
```

#### Опции Toast

```ts
showSuccess('Message', {
  summary: 'Custom Summary',
  detail: 'Additional details',
  life: 5000,
  closable: true,
  position: 'top-right',
})
```

### useBreakpoints

Работа с breakpoints для responsive дизайна.

```vue
<script setup lang="ts">
import { useScreenBreakpoints } from '@/shared/composables'

const { mobile, activeBreakpoint, breakpoints } = useScreenBreakpoints()

// Проверка мобильного устройства
if (mobile.value) {
  // Логика для мобильных устройств
}

// Текущий breakpoint
console.log(activeBreakpoint.value) // 'mobile', 'tablet', 'laptop', 'desktop'

// Использование breakpoints
const isTablet = breakpoints.between('tablet', 'laptop')
const isDesktop = breakpoints.greaterThan('laptop')
</script>
```

#### Доступные breakpoints

- `mobile` - < 668px
- `tablet` - 668px - 1199px
- `laptop` - 1199px - 1520px
- `desktop` - >= 1520px

### useValidationSchema

Создание локализованных схем валидации.

```vue
<script setup lang="ts">
import { useValidationSchema } from '@/shared/composables'
import { createSignInSchema } from '@/validations/schemas/auth'
import { useForm } from 'vee-validate'

const { validationSchema } = useValidationSchema(createSignInSchema)

const form = useForm({
  validationSchema,
  initialValues: {
    email: '',
    password: '',
  },
})
</script>
```

### useValidationForm

Упрощенное создание формы с валидацией.

```vue
<script setup lang="ts">
import { useValidationForm } from '@/shared/composables'
import { createSignInSchema } from '@/validations/schemas/auth'

const { form } = useValidationForm(createSignInSchema, {
  initialValues: {
    email: '',
    password: '',
  },
})

const onSubmit = form.handleSubmit((values) => {
  console.log('Form values:', values)
})
</script>
```

Подробнее: [Validation Guide](./Validation.md)

## Создание собственного composable

### Базовый пример

```ts
// src/shared/composables/useCounter.ts
import { ref, computed } from 'vue'

export function useCounter(initialValue = 0) {
  const count = ref(initialValue)
  
  const doubleCount = computed(() => count.value * 2)
  
  const increment = () => {
    count.value++
  }
  
  const decrement = () => {
    count.value--
  }
  
  const reset = () => {
    count.value = initialValue
  }
  
  return {
    count,
    doubleCount,
    increment,
    decrement,
    reset,
  }
}
```

### Использование

```vue
<script setup lang="ts">
import { useCounter } from '@/shared/composables/useCounter'

const { count, doubleCount, increment, decrement, reset } = useCounter(10)
</script>

<template>
  <div>
    <p>Count: {{ count }}</p>
    <p>Double: {{ doubleCount }}</p>
    <button @click="increment">+</button>
    <button @click="decrement">-</button>
    <button @click="reset">Reset</button>
  </div>
</template>
```

### Composable с API

```ts
// src/shared/composables/useUsers.ts
import { ref, onMounted } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { UsersAPI } from '@/api'

export function useUsers() {
  const { data: users, isLoading, error, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: () => UsersAPI.getUsers(),
  })
  
  return {
    users,
    isLoading,
    error,
    refetch,
  }
}
```

### Composable с store

```ts
// src/shared/composables/useAuth.ts
import { computed } from 'vue'
import { useAuthStore } from '@/stores'
import { useRouter } from 'vue-router'

export function useAuth() {
  const authStore = useAuthStore()
  const router = useRouter()
  
  const isAuthenticated = computed(() => authStore.isAuth)
  const user = computed(() => authStore.user)
  
  const login = async (credentials: LoginCredentials) => {
    await authStore.login(credentials)
    router.push('/dashboard')
  }
  
  const logout = () => {
    authStore.logout()
    router.push('/auth')
  }
  
  return {
    isAuthenticated,
    user,
    login,
    logout,
  }
}
```

## Auto-import

Composables автоматически импортируются через `unplugin-auto-import`. Доступны без явного импорта:

- Vue composables (`ref`, `computed`, `watch`, etc.)
- Vue Router (`useRouter`, `useRoute`)
- Pinia (`defineStore`, `storeToRefs`)

## Best Practices

1. **Именование** - используйте префикс `use` (например, `useCounter`)
2. **Типизация** - типизируйте параметры и возвращаемые значения
3. **Переиспользование** - выносите общую логику в composables
4. **Документация** - документируйте сложные composables
5. **Тестирование** - тестируйте composables отдельно

## Примеры

### Composable для работы с формой

```ts
// src/shared/composables/useForm.ts
import { ref } from 'vue'
import { useToast } from './useToast'

export function useForm<T extends Record<string, any>>(
  submitFn: (values: T) => Promise<void>
) {
  const loading = ref(false)
  const error = ref<string | null>(null)
  const { showError, showSuccess } = useToast()
  
  const submit = async (values: T) => {
    loading.value = true
    error.value = null
    
    try {
      await submitFn(values)
      showSuccess('Form submitted successfully')
    } catch (err: any) {
      error.value = err.message
      showError(err.message)
    } finally {
      loading.value = false
    }
  }
  
  return {
    loading,
    error,
    submit,
  }
}
```

### Composable для debounce

```ts
// src/shared/composables/useDebounce.ts
import { ref, watch } from 'vue'
import { debounce } from '@/shared/utils/debounce/debounce'

export function useDebounce<T>(value: Ref<T>, delay = 300) {
  const debouncedValue = ref(value.value) as Ref<T>
  
  const debouncedUpdate = debounce((newValue: T) => {
    debouncedValue.value = newValue
  }, delay)
  
  watch(value, (newValue) => {
    debouncedUpdate(newValue)
  })
  
  return debouncedValue
}
```

## Связанные разделы

- [Internationalization](./Internationalization.md) - useI18n
- [Validation](./Validation.md) - useValidationSchema и useValidationForm
- [Components](./Components.md) - Использование в компонентах
- [State Management](./State-Management.md) - Интеграция с stores

