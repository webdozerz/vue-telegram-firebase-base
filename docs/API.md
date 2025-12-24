# API

Руководство по работе с API в проекте.

## Обзор

Проект использует Xior для HTTP запросов с автоматической обработкой ошибок, интерсепторов и оберткой для упрощения работы с API.

## Структура API

```
api/
├── index.ts             # Экспорт API инстансов
└── services/            # API сервисы по модулям
    └── main/
        ├── index.ts     # Методы API
        └── types.ts     # Типы для API
```

## Создание API сервиса

### 1. Создание типов

```ts
// src/api/services/example/types.ts
export interface IExample {
  id: string
  name: string
  email: string
}

export interface ICreateExample {
  name: string
  email: string
}
```

### 2. Создание сервиса

```ts
// src/api/services/example/index.ts
import type { IExample, ICreateExample } from './types'
import { DefaultAPI } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

const { get, post, put, delete: del, patch } = apiWrapper(DefaultAPI)

const Example = {
  // GET запрос
  getExamples(): Promise<IExample[]> {
    return get('examples')
  },

  // GET с параметрами
  getExample(id: string): Promise<IExample> {
    return get(`examples/${id}`)
  },

  // POST запрос
  createExample(data: ICreateExample): Promise<IExample> {
    return post('examples', data)
  },

  // PUT запрос
  updateExample(id: string, data: Partial<ICreateExample>): Promise<IExample> {
    return put(`examples/${id}`, data)
  },

  // PATCH запрос
  patchExample(id: string, data: Partial<ICreateExample>): Promise<IExample> {
    return patch(`examples/${id}`, data)
  },

  // DELETE запрос
  deleteExample(id: string): Promise<void> {
    return del(`examples/${id}`)
  },

  // GET с query параметрами
  searchExamples(query: string): Promise<IExample[]> {
    return get('examples/search', { q: query })
  },

  // GET blob (для файлов)
  downloadFile(id: string): Promise<Blob> {
    return getBlob(`files/${id}`)
  },
}

export default Example
```

### 3. Экспорт сервиса

```ts
// src/api/index.ts
export { default as ExampleAPI } from './services/example'
```

## Использование API

### Базовое использование

```vue
<script setup lang="ts">
import { ExampleAPI } from '@/api'
import { ref, onMounted } from 'vue'

const examples = ref([])

onMounted(async () => {
  try {
    examples.value = await ExampleAPI.getExamples()
  } catch (error) {
    console.error('Failed to load examples:', error)
  }
})
</script>
```

### С TanStack Query

Рекомендуется использовать TanStack Query для управления состоянием сервера:

```vue
<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { ExampleAPI } from '@/api'

// Запрос данных
const { data: examples, isLoading, error } = useQuery({
  queryKey: ['examples'],
  queryFn: () => ExampleAPI.getExamples(),
})

// Мутация (создание)
const queryClient = useQueryClient()
const createMutation = useMutation({
  mutationFn: (data: ICreateExample) => ExampleAPI.createExample(data),
  onSuccess: () => {
    // Обновление кэша
    queryClient.invalidateQueries({ queryKey: ['examples'] })
  },
})

const handleCreate = () => {
  createMutation.mutate({
    name: 'Example',
    email: 'example@example.com',
  })
}
</script>
```

## Стратегии кеширования

При работе с TanStack Query важно правильно настроить кеширование для разных типов данных. Ниже приведены рекомендации по выбору стратегии кеширования.

### ❌ НЕ КЕШИРОВАТЬ

**Когда использовать:**

- Токены доступа и refresh tokens
- Данные платежей и финансовых транзакций
- Временные пароли и OTP коды
- Критичная информация о безопасности

**Настройки TanStack Query:**

```ts
const { data } = useQuery({
  queryKey: ['sensitive-data'],
  queryFn: fetchSensitiveData,
  staleTime: 0,
  gcTime: 0, // ранее cacheTime
  refetchOnMount: true,
  refetchOnWindowFocus: true,
})
```

### ⚡ КОРОТКОЕ КЕШИРОВАНИЕ (30 сек - 1 мин)

**Когда использовать:**

- Данные профиля пользователя
- Корзина покупок
- Баланс счета
- Избранное/закладки
- Список уведомлений (прочитанные/непрочитанные)

**Настройки TanStack Query:**

```ts
const { data: userProfile } = useQuery({
  queryKey: ['user-profile'],
  queryFn: fetchUserProfile,
  staleTime: 30 * 1000, // 30 секунд
  gcTime: 5 * 60 * 1000, // 5 минут
  refetchOnMount: true,
  refetchOnWindowFocus: true,
})
```

### ⏱️ СРЕДНЕЕ КЕШИРОВАНИЕ (1-5 мин)

**Когда использовать:**

- Список товаров в каталоге
- Новости и статьи
- Комментарии
- Поисковые результаты
- Данные дашборда
- Статистика с умеренным обновлением

**Настройки TanStack Query:**

```ts
const { data: products } = useQuery({
  queryKey: ['products', filters],
  queryFn: () => fetchProducts(filters),
  staleTime: 2 * 60 * 1000, // 2 минуты
  gcTime: 10 * 60 * 1000, // 10 минут
  refetchOnMount: false,
  refetchOnWindowFocus: false,
})
```

### 📦 ДОЛГОЕ КЕШИРОВАНИЕ (5-15 мин)

**Когда использовать:**

- Справочники и каталоги
- Категории товаров
- Настройки приложения
- FAQ и справочная информация
- Метаданные
- Публичные профили

**Настройки TanStack Query:**

```ts
const { data: categories } = useQuery({
  queryKey: ['categories'],
  queryFn: fetchCategories,
  staleTime: 10 * 60 * 1000, // 10 минут
  gcTime: 30 * 60 * 1000, // 30 минут
  refetchOnMount: false,
  refetchOnWindowFocus: false,
})
```

### ♾️ МАКСИМАЛЬНОЕ КЕШИРОВАНИЕ (до перезагрузки или 24ч)

**Когда использовать:**

- Список стран и городов
- Справочник валют
- Языки приложения
- Таймзоны
- Статические конфигурации
- Переводы (i18n)

**Настройки TanStack Query:**

```ts
const { data: countries } = useQuery({
  queryKey: ['countries'],
  queryFn: fetchCountries,
  staleTime: Infinity,
  gcTime: 24 * 60 * 60 * 1000, // 24 часа
  refetchOnMount: false,
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
})
```

### 🔄 POLLING / РЕАЛТАЙМ (3-10 сек)

**Когда использовать:**

- Чаты и мессенджеры
- Уведомления в реальном времени
- Статусы заказов
- Live данные (биржи, ставки)
- Онлайн-статусы пользователей
- Прогресс выполнения задач

**Настройки TanStack Query:**

```ts
const { data: notifications } = useQuery({
  queryKey: ['notifications'],
  queryFn: fetchNotifications,
  staleTime: 0,
  gcTime: 1 * 60 * 1000, // 1 минута
  refetchInterval: 5 * 1000, // опрос каждые 5 секунд
  refetchIntervalInBackground: true, // продолжать при неактивной вкладке
})
```

**Альтернатива с WebSocket:**

```ts
// Для настоящего реалтайма лучше использовать WebSocket
// и обновлять кеш вручную
const queryClient = useQueryClient()

// В WebSocket обработчике:
socket.on('notification', (data) => {
  queryClient.setQueryData(['notifications'], data)
})
```

## Глобальная конфигурация TanStack Query

### Настройка по умолчанию

```ts
// src/main.ts или src/plugins/tanstack-query.ts
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Глобальные настройки по умолчанию
      staleTime: 1 * 60 * 1000, // 1 минута
      gcTime: 5 * 60 * 1000, // 5 минут
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      retry: 1,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
  },
})

app.use(VueQueryPlugin, { queryClient })
```

## Полезные паттерны

### 1. Инвалидация кеша после мутации

```ts
const queryClient = useQueryClient()

const mutation = useMutation({
  mutationFn: updateProduct,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['products'] })
  },
})
```

### 2. Оптимистичные обновления

```ts
const mutation = useMutation({
  mutationFn: updateCart,
  onMutate: async (newCart) => {
    // Отменить текущие запросы
    await queryClient.cancelQueries({ queryKey: ['cart'] })
    
    // Сохранить предыдущее состояние
    const previousCart = queryClient.getQueryData(['cart'])
    
    // Оптимистично обновить
    queryClient.setQueryData(['cart'], newCart)
    
    return { previousCart }
  },
  onError: (err, newCart, context) => {
    // Откатить при ошибке
    queryClient.setQueryData(['cart'], context?.previousCart)
  },
})
```

### 3. Prefetching (предзагрузка)

```ts
const queryClient = useQueryClient()

// Предзагрузить данные при наведении
const prefetchProduct = (productId: string) => {
  queryClient.prefetchQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProduct(productId),
    staleTime: 5 * 60 * 1000,
  })
}
```

### 4. Условные запросы

```ts
// Запрос выполнится только если есть userId
const { data: user } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
  enabled: !!userId, // запрос выполнится только если userId существует
  staleTime: 2 * 60 * 1000,
})
```

## Важные замечания

1. **staleTime vs gcTime:**
   - `staleTime` - как долго данные считаются "свежими" (не будет повторных запросов)
   - `gcTime` (ранее `cacheTime`) - как долго неиспользуемые данные хранятся в памяти

2. **Не злоупотребляйте refetchInterval:**
   - Для реалтайм данных рассмотрите WebSocket
   - Интервал < 3 секунд создает большую нагрузку
   - Используйте `refetchIntervalInBackground: false` если не критично

3. **Инвалидация кеша:**
   - После мутаций всегда инвалидируйте связанные запросы
   - Используйте паттерны queryKey для групповой инвалидации

4. **Управление памятью:**
   - Не делайте `gcTime: Infinity` без необходимости
   - Используйте `placeholderData` для плавной пагинации

5. **DevTools:**
   - Установите `@tanstack/vue-query-devtools` для отладки
   - Мониторьте количество запросов и размер кеша

## Диаграмма выбора стратегии кеширования

Ниже представлена диаграмма принятия решений для выбора подходящей стратегии кеширования:

```mermaid
graph TD
    Start[Получение данных с API] --> Q1{Данные персональные<br/>или конфиденциальные?}
    
    Q1 -->|Да| Q2{Критичны для безопасности?}
    Q1 -->|Нет| Q3{Данные часто меняются?}
    
    Q2 -->|Да| NoCache[НЕ КЕШИРОВАТЬ]
    Q2 -->|Нет| Q4{Требуют актуальности?}
    
    Q4 -->|Да| ShortCache[Короткое кеширование]
    Q4 -->|Нет| MediumCache[Среднее кеширование]
    
    Q3 -->|Да| Q5{Реалтайм данные?}
    Q3 -->|Нет| Q6{Справочные данные?}
    
    Q5 -->|Да| Polling[Polling/WebSocket]
    Q5 -->|Нет| Q7{Обновляются часто?}
    
    Q7 -->|Да| ShortCache
    Q7 -->|Нет| MediumCache
    
    Q6 -->|Да| Q8{Полностью статичны?}
    Q6 -->|Нет| LongCache[Долгое кеширование]
    
    Q8 -->|Да| MaxCache[Максимальное кеширование]
    Q8 -->|Нет| LongCache
```

## API Wrapper

`apiWrapper` предоставляет удобные методы для работы с API:

### Методы

- `get<T>(url, params?, options?)` - GET запрос
- `post<T>(url, data?, options?)` - POST запрос
- `put<T>(url, data?, options?)` - PUT запрос
- `patch<T>(url, data?, options?)` - PATCH запрос
- `delete<T>(url, params?, options?)` - DELETE запрос
- `getBlob(url, params?, options?)` - GET запрос для файлов
- `request<T>(config)` - Универсальный запрос

### Опции запроса

```ts
interface ApiRequestOptions {
  data?: unknown
  params?: Record<string, unknown>
  headers?: Record<string, string>
  timeout?: number
  responseType?: 'json' | 'blob' | 'text' | 'arraybuffer'
}
```

### Примеры с опциями

```ts
// Кастомные заголовки
await post('examples', data, {
  headers: {
    'X-Custom-Header': 'value',
  },
})

// Увеличенный timeout
await get('examples', {}, {
  timeout: 60000,
})

// Получение текста
await request({
  url: 'examples/export',
  method: 'GET',
  responseType: 'text',
})
```

## Interceptors

### Request Interceptor

Автоматически добавляет:
- Уникальный идентификатор запроса (`xRequestId`)
- Логирование в development режиме

### Response Interceptor

Автоматически:
- Обрабатывает ошибки
- Показывает Toast уведомления об ошибках
- Логирует ошибки в development режиме

## Обработка ошибок

Ошибки автоматически обрабатываются и показываются через Toast. Для кастомной обработки:

```ts
try {
  await ExampleAPI.createExample(data)
} catch (error) {
  // Ошибка уже показана через Toast
  // Дополнительная обработка
  if (error.response?.status === 401) {
    // Обработка неавторизованного пользователя
  }
}
```

## Конфигурация API

### Переменные окружения

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_CREDENTIALS=true
```

### Создание кастомного инстанса

```ts
import { createAPIInstance } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

const CustomAPI = createAPIInstance({
  baseURL: 'https://custom-api.com',
  timeout: 60000,
  withCredentials: false,
})

const { get, post } = apiWrapper(CustomAPI)
```

## Типизация

### Типы запросов и ответов

```ts
// Типы для запроса
interface ICreateExample {
  name: string
  email: string
}

// Типы для ответа
interface IExample {
  id: string
  name: string
  email: string
  createdAt: string
}

// Использование в сервисе
const Example = {
  createExample(data: ICreateExample): Promise<IExample> {
    return post<IExample>('examples', data)
  },
}
```

## Best Practices

1. **Типизация** - типизируйте все запросы и ответы
2. **Модульность** - один сервис на функциональность
3. **TanStack Query** - используйте для управления состоянием сервера
4. **Обработка ошибок** - обрабатывайте ошибки на уровне компонента
5. **Константы** - используйте константы для URL

## Примеры

### Полный пример сервиса

```ts
// src/api/services/users/index.ts
import type { IUser, ICreateUser, IUpdateUser } from './types'
import { DefaultAPI } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

const { get, post, put, delete: del } = apiWrapper(DefaultAPI)

const Users = {
  getUsers(params?: { page?: number; limit?: number }): Promise<IUser[]> {
    return get('users', params)
  },

  getUser(id: string): Promise<IUser> {
    return get(`users/${id}`)
  },

  createUser(data: ICreateUser): Promise<IUser> {
    return post('users', data)
  },

  updateUser(id: string, data: IUpdateUser): Promise<IUser> {
    return put(`users/${id}`, data)
  },

  deleteUser(id: string): Promise<void> {
    return del(`users/${id}`)
  },
}

export default Users
```

### Использование в компоненте

```vue
<template>
  <div>
    <div v-if="isLoading">Loading...</div>
    <div v-else-if="error">Error: {{ error.message }}</div>
    <div v-else>
      <div v-for="user in users" :key="user.id">
        {{ user.name }}
      </div>
    </div>
    <button @click="handleCreate">Create User</button>
  </div>
</template>

<script setup lang="ts">
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import { UsersAPI } from '@/api'

const queryClient = useQueryClient()

const { data: users, isLoading, error } = useQuery({
  queryKey: ['users'],
  queryFn: () => UsersAPI.getUsers(),
})

const createMutation = useMutation({
  mutationFn: (data: ICreateUser) => UsersAPI.createUser(data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['users'] })
  },
})

const handleCreate = () => {
  createMutation.mutate({
    name: 'John Doe',
    email: 'john@example.com',
  })
}
</script>
```

## Связанные разделы

- [Architecture](./Architecture.md) - Структура проекта
- [State Management](./State-Management.md) - Управление состоянием
- [Composables](./Composables.md) - Composables для работы с API

