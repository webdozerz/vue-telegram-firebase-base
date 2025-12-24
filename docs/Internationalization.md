# Internationalization

Руководство по настройке и использованию интернационализации (i18n) в проекте.

## Обзор

Проект использует Vue I18n для поддержки нескольких языков. Поддерживаются языки: русский (ru), английский (en) и арабский (ar) с поддержкой RTL.

## Поддерживаемые языки

- **ru** - Русский (LTR)
- **en** - Английский (LTR)
- **ar** - Арабский (RTL)

## Структура переводов

```
locales/
├── ru.json              # Русские переводы
├── en.json              # Английские переводы
├── ar.json              # Арабские переводы
└── validations/         # Переводы сообщений валидации
    ├── ru.ts
    ├── en.ts
    ├── ar.ts
    └── index.ts
```

## Использование composable

### Базовое использование

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'

const { t, locale, setLocale, toggleLocale } = useI18n()

// Перевод текста
const message = t('common.welcome')

// Текущая локаль
console.log(locale.value) // 'ru', 'en', или 'ar'

// Переключение локали
setLocale('en')
toggleLocale() // Переключает между ru -> en -> ar -> ru
</script>

<template>
  <div>
    <p>{{ t('common.welcome') }}</p>
    <button @click="toggleLocale">Switch Language</button>
  </div>
</template>
```

## Перевод текста

### Простой перевод

```vue
<template>
  <p>{{ t('common.welcome') }}</p>
</template>
```

### Перевод с параметрами

```json
{
  "greeting": "Привет, {name}!"
}
```

```vue
<template>
  <p>{{ t('greeting', { name: 'Иван' }) }}</p>
</template>
```

### Перевод с плейсхолдерами

```json
{
  "message": "У вас {count} сообщений"
}
```

```vue
<template>
  <p>{{ t('message', { count: 5 }) }}</p>
</template>
```

## Форматирование дат

### Доступные форматы

- `short` - Краткий формат (01.01.2024)
- `medium` - Средний формат (1 янв. 2024)
- `long` - Полный формат (1 января 2024)
- `full` - С днем недели (понедельник, 1 января 2024)
- `datetime` - Дата и время (01.01.2024, 12:00)
- `time` - Только время (12:00)

### Использование

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'

const { formatDate, formatDateTime, formatTime } = useI18n()

const date = new Date()

// Форматирование даты
const shortDate = formatDate(date, 'short')
const longDate = formatDate(date, 'long')
const dateTime = formatDateTime(date)
const time = formatTime(date)
</script>

<template>
  <div>
    <p>Краткая дата: {{ formatDate(new Date(), 'short') }}</p>
    <p>Дата и время: {{ formatDateTime(new Date()) }}</p>
    <p>Время: {{ formatTime(new Date()) }}</p>
  </div>
</template>
```

## Форматирование чисел

### Доступные форматы

- `decimal` - Десятичное число (1,234.56)
- `currency` - Валюта (1,234.56 ₽)
- `percent` - Процент (15%)
- `integer` - Целое число (1,234)

### Использование

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'

const { formatNumber, formatCurrency, formatPercent } = useI18n()

const number = 1234.56

// Форматирование чисел
const decimal = formatNumber(number, 'decimal')
const currency = formatCurrency(number, 'USD')
const percent = formatPercent(0.15)
</script>

<template>
  <div>
    <p>Десятичное: {{ formatNumber(1234.56, 'decimal') }}</p>
    <p>Валюта: {{ formatCurrency(1234.56, 'USD') }}</p>
    <p>Процент: {{ formatPercent(0.15) }}</p>
  </div>
</template>
```

## RTL поддержка

Для арабского языка автоматически применяется RTL направление:

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'

const { locale, direction, isRTL } = useI18n()

// Проверка направления
if (isRTL.value) {
  // Логика для RTL
}
</script>
```

Атрибуты `dir` и `lang` автоматически применяются к `document.documentElement`.

## Добавление переводов

### 1. Добавление ключа в JSON файлы

```json
// locales/ru.json
{
  "mySection": {
    "title": "Заголовок",
    "description": "Описание"
  }
}
```

```json
// locales/en.json
{
  "mySection": {
    "title": "Title",
    "description": "Description"
  }
}
```

### 2. Использование в компоненте

```vue
<template>
  <div>
    <h1>{{ t('mySection.title') }}</h1>
    <p>{{ t('mySection.description') }}</p>
  </div>
</template>
```

## Переводы валидации

Сообщения валидации хранятся отдельно в `locales/validations/`:

```ts
// locales/validations/ru.ts
export default {
  required: ({ field }: { field: string }) => `Поле "${field}" обязательно`,
  email: 'Неверный формат email',
  min: ({ field, min }: { field: string; min: number }) => 
    `Поле "${field}" должно содержать минимум ${min} символов`,
}
```

Подробнее см. [Validation Guide](./Validation.md).

## Сохранение локали

Локаль пользователя автоматически сохраняется в `localStorage` с ключом `user-locale` и восстанавливается при следующем посещении.

## Определение локали по умолчанию

Локаль определяется в следующем порядке:

1. Сохраненная локаль в `localStorage`
2. Язык браузера
3. По умолчанию: `ru`

## API composable

### `useI18n()`

Возвращает объект с методами:

- `locale` - Текущая локаль (ref)
- `direction` - Направление текста: 'ltr' | 'rtl' (computed)
- `isRTL` - Является ли текущая локаль RTL (computed)
- `t` - Функция перевода
- `te` - Проверка существования ключа перевода
- `setLocale(locale)` - Установка локали
- `toggleLocale()` - Переключение между локалями
- `formatDate(value, format?)` - Форматирование даты
- `formatDateTime(value)` - Форматирование даты и времени
- `formatTime(value)` - Форматирование времени
- `formatNumber(value, format?, options?)` - Форматирование числа
- `formatCurrency(value, currency?)` - Форматирование валюты
- `formatPercent(value)` - Форматирование процента

## Best Practices

1. **Используйте вложенные ключи** для организации переводов
2. **Именование ключей** - используйте понятные имена
3. **Параметризация** - используйте параметры для динамических значений
4. **Проверка ключей** - используйте `te()` для проверки существования ключа
5. **Типизация** - TypeScript типы для переводов доступны через `MessageSchema`

## Примеры

### Полный пример компонента

```vue
<template>
  <div>
    <h1>{{ t('page.title') }}</h1>
    <p>{{ t('page.description', { name: userName }) }}</p>
    
    <div>
      <p>Дата: {{ formatDate(currentDate, 'long') }}</p>
      <p>Время: {{ formatTime(currentDate) }}</p>
      <p>Сумма: {{ formatCurrency(amount, 'USD') }}</p>
    </div>
    
    <div>
      <button @click="setLocale('ru')">Русский</button>
      <button @click="setLocale('en')">English</button>
      <button @click="setLocale('ar')">العربية</button>
      <button @click="toggleLocale">Toggle</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from '@/shared/composables'

const { t, locale, setLocale, toggleLocale, formatDate, formatTime, formatCurrency } = useI18n()

const userName = ref('Иван')
const currentDate = new Date()
const amount = 1234.56
</script>
```

## Связанные разделы

- [Composables](./Composables.md) - Другие composables
- [Validation](./Validation.md) - Переводы валидации
- [Components](./Components.md) - Использование в компонентах

