# Нейминг

Данный документ описывает соглашения по именованию в проекте для обеспечения единообразия и читаемости кода.

## Система префиксов

### Основные префиксы

| Префикс | Назначение | Описание |
|---------|------------|----------|
| `Q` | Общие компоненты | Основные компоненты приложения |
| `U` | UI компоненты | Переиспользуемые элементы интерфейса |
| `V` | Директивы | Кастомные директивы Vue |

## Правила именования

### Файловая структура

- Все имена файлов используют **PascalCase**

**Примеры корректных имен:**

```
QDashboard.vue
UCard.vue
UButton.vue
```

### Дочерние компоненты

Дочерние компоненты должны содержать **полное наименование родителя** + описательное имя:

```
QDashboard.vue                 # Родительский компонент
QDashboardChild.vue        # Дочерний компонент
QDashboardChildList.vue    # Дочерний компонент со списком
QDashboardSettings.vue     # Дочерний компонент настроек
```

### Использование в шаблонах

В шаблонах Vue используется **PascalCase**:

```vue
<template>
  <div>
    <QDashboard>
      <QDashboardChild />
      <QDashboardChildList />
    </QDashboard>
    
    <UCard>
      <UButton />
    </UCard>
  </div>
</template>
```

## Примеры использования

### Общие компоненты (Q)

```
QHeader.vue
QNavigation.vue
QFooter.vue
QDashboard.vue
QProfile.vue
```

### UI компоненты (U)

```
UButton.vue
UCard.vue
UModal.vue
UInput.vue
USelect.vue
```

### Директивы (V)

```
vFocus.js
vOutsideClick.js
vPermissions.js
```

## Именование переменных

### Булевые переменные

Должны иметь префикс `is`, `has`, `can`, `should`:

```javascript
// Правильно
isLoading
isVisible
isActive
hasPermission
canEdit
shouldUpdate

// Неправильно
loading
visible
active
permission
edit
update
```

### Функции и методы

- Используется **camelCase**
- Название должно быть глаголом или начинаться с глагола

```javascript
// Правильно
getUserData()
handleClick()
validateForm()
fetchUserProfile()
toggleModal()

// Неправильно
userData()
click()
form()
userProfile()
modal()
```

### Константы

Используется **SCREAMING_SNAKE_CASE**:

```javascript
const API_BASE_URL = 'https://api.example.com'
const MAX_RETRY_COUNT = 3
const DEFAULT_TIMEOUT = 5000
```

### Обычные переменные

Используется **camelCase**, название должно быть существительным:

```javascript
const userName = 'John Doe'
const userAge = 25
const selectedItems = []
const currentDate = new Date()
```

### События (Events)

Используется префикс `on` + название события в **camelCase**:

```javascript
// Правильно
onUserClick
onFormSubmit
onDataLoad
onModalClose

// Неправильно
userClick
formSubmit
dataLoad
modalClose
```

## TypeScript типы данных

### Интерфейсы

Используется префикс `I` + **PascalCase**:

```typescript
interface IUser {
  id: number
  name: string
  email: string
}

interface IProduct {
  id: number
  title: string
  price: number
}

interface IApiResponse {
  data: any
  status: number
  message: string
}
```

### Типы (Types)

Используется суффикс `T` + **PascalCase**:

```typescript
type TUser = {
  id: number
  name: string
  role: string
}

type TApiResponse = {
  success: boolean
  data: any
}

type StatusType = 'loading' | 'success' | 'error'
```

### Енумы (Enums)

Используется **PascalCase** для имени и **SCREAMING_SNAKE_CASE** для значений:

```typescript
enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}

enum ApiEndpoints {
  USERS = '/api/users',
  PRODUCTS = '/api/products',
  ORDERS = '/api/orders'
}
```

## Композаблы (Composables)

Используется префикс `use` + **camelCase**:

```javascript
// Файлы
useAuth.js
useLocalStorage.js
useApi.js
usePagination.js
useValidation.js

// Использование
const { login, logout, isAuthenticated } = useAuth()
const { saveItem, getItem } = useLocalStorage()
const { fetchData, isLoading } = useApi()
```

## Stores (Хранилища)

Используется суффикс `Store` + **camelCase**:

```javascript
// Файлы
userStore.js
cartStore.js
authStore.js
productsStore.js

// Использование
import { userStore } from '@/stores/userStore'
import { cartStore } from '@/stores/cartStore'
```

## CSS классы

Используется **BEM методология** с **kebab-case**:

```css
/* Блок */
.card {}
.button {}
.modal {}

/* Элемент */
.card__title {}
.card__content {}
.card__footer {}

/* Модификатор */
.card_large {}
.card_highlighted {}
.button_primary {}
.button_disabled {}

/* Состояние */
.card.is-loading {}
.modal.is-open {}
.button.is-active {}
```

## Роуты и маршрутизация

### URL пути

Используется **kebab-case**:

```javascript
// Правильно
/user-profile
/product-details
/order-history
/admin-dashboard

// Неправильно
/userProfile
/productDetails
/orderHistory
/adminDashboard
```

### Имена роутов

Используется **camelCase**:

```javascript
const routes = [
  {
    path: '/user-profile',
    name: 'userProfile',
    component: () => import('@/views/UserProfile.vue')
  },
  {
    path: '/product-details/:id',
    name: 'productDetails',
    component: () => import('@/views/ProductDetails.vue')
  },
  {
    path: '/order-history',
    name: 'orderHistory',
    component: () => import('@/views/OrderHistory.vue')
  }
]
```

### Параметры маршрута

Используется **camelCase**:

```javascript
// В роуте
{ path: '/user/:userId/order/:orderId' }

// В компоненте
const { userId, orderId } = route.params
```

