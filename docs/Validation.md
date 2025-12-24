# Validation

Руководство по валидации форм с использованием Vee-Validate и Yup.

## Обзор

Проект использует Vee-Validate 4 для валидации форм и Yup для создания схем валидации. Все сообщения валидации локализованы и автоматически обновляются при смене языка.

**Важно:** В проекте используется только хук `useForm` через composable `useValidationForm`. Компонент `Form` от vee-validate **не используется**. Вместо него используется обычный HTML элемент `<form>` с обработчиком `@submit.prevent`.

## Базовая настройка

### Создание схемы валидации

```ts
// src/validations/schemas/example.ts
import type { ValidationMessageGetter } from './common'
import * as yup from 'yup'
import { createCommonSchemas } from './common'

export function createExampleSchema(getMessage: ValidationMessageGetter) {
  const commonSchemas = createCommonSchemas(getMessage)

  return yup.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    name: yup
      .string()
      .required(getMessage('required', { field: 'name' }))
      .min(2, getMessage('min', { field: 'name', length: '2' })),
  })
}
```

### Использование с useValidationSchema

```vue
<script setup lang="ts">
import { useValidationSchema } from '@/shared/composables'
import { createExampleSchema } from '@/validations/schemas/example'
import { useForm } from 'vee-validate'

const { validationSchema } = useValidationSchema(createExampleSchema)

const form = useForm({
  validationSchema,
  initialValues: {
    email: '',
    password: '',
    name: '',
  },
})

const onSubmit = form.handleSubmit((values) => {
  console.log('Form values:', values)
})
</script>

<template>
  <form @submit.prevent="onSubmit">
    <UInput
      v-model="form.values.email"
      name="email"
      label="Email"
    />
    <UInput
      v-model="form.values.password"
      name="password"
      type="password"
      label="Password"
    />
    <UInput
      v-model="form.values.name"
      name="name"
      label="Name"
    />
    <button 
      type="submit"
      :disabled="!form.meta.value.valid"
    >
      Submit
    </button>
  </form>
</template>
```

**Примечание:** Используйте `@submit.prevent` для предотвращения стандартного поведения формы. Контекст формы автоматически предоставляется через `useForm`, поэтому компонент `Form` от vee-validate не требуется.

## Важно: Не используйте компонент Form

В проекте **не используется** компонент `<Form>` от vee-validate. Вместо этого:

- Используйте обычный HTML элемент `<form>` с `@submit.prevent`
- Контекст формы автоматически предоставляется через хук `useForm` (внутри `useValidationForm`)
- Компонент `UInput` автоматически находит контекст формы через `useField`

**Неправильно:**
```vue
<template>
  <Form :validation-schema="schema" @submit="onSubmit">
    <!-- поля формы -->
  </Form>
</template>
```

**Правильно:**
```vue
<template>
  <form @submit.prevent="onSubmit">
    <!-- поля формы -->
  </form>
</template>
```

## Использование useValidationForm

Упрощенный способ создания формы с валидацией. Это **предпочтительный** способ работы с формами в проекте:

```vue
<script setup lang="ts">
import { useValidationForm } from '@/shared/composables'
import { createExampleSchema } from '@/validations/schemas/example'

const { form } = useValidationForm(createExampleSchema, {
  initialValues: {
    email: '',
    password: '',
    name: '',
  },
})

const onSubmit = form.handleSubmit((values) => {
  console.log('Form values:', values)
})
</script>

<template>
  <form @submit.prevent="onSubmit">
    <UInput
      v-model="form.values.email"
      name="email"
      label="Email"
    />
    <button 
      type="submit"
      :disabled="!form.meta.value.valid"
    >
      Submit
    </button>
  </form>
</template>
```

**Важно:** 
- Используйте обычный HTML элемент `<form>`, а не компонент `<Form>` от vee-validate
- Контекст формы автоматически предоставляется через `useForm` внутри `useValidationForm`
- Компонент `UInput` автоматически находит контекст формы через `useField`

## Общие схемы валидации

В проекте доступны готовые схемы валидации:

### Email

```ts
email: yup
  .string()
  .required()
  .email()
```

### Password

Требования к паролю:
- Минимум 8 символов
- Минимум одна заглавная буква
- Минимум один специальный символ

```ts
password: yup
  .string()
  .required()
  .min(8)
  .matches(PASSWORD_PATTERN)
```

### Число больше нуля

```ts
greaterThanZero: yup
  .number()
  .positive()
  .moreThan(0)
  .required()
```

### Строка с ограничениями длины

```ts
// Минимальная длина
stringMin: (min: number, fieldName?: string) => yup
  .string()
  .required()
  .min(min)

// Максимальная длина
stringMax: (max: number, fieldName?: string) => yup
  .string()
  .required()
  .max(max)

// Минимальная и максимальная длина
stringMinMax: (min: number, max: number, fieldName?: string) => yup
  .string()
  .required()
  .min(min)
  .max(max)
```

## Примеры схем

### Форма входа

```ts
// src/validations/schemas/auth.ts
export function createSignInSchema(getMessage: ValidationMessageGetter) {
  const commonSchemas = createCommonSchemas(getMessage)

  return yup.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
  })
}
```

### Форма регистрации

```ts
export function createSignUpSchema(getMessage: ValidationMessageGetter) {
  const commonSchemas = createCommonSchemas(getMessage)

  return yup.object({
    email: commonSchemas.email,
    password: commonSchemas.password,
    passwordConfirm: yup
      .string()
      .required(getMessage('required', { field: 'passwordConfirm' }))
      .oneOf([yup.ref('password')], getMessage('password_confirm')),
  })
}
```

## Использование с UInput

Компонент `UInput` автоматически интегрируется с Vee-Validate через хук `useField`. Контекст формы автоматически находится через `useForm`, поэтому компонент `Form` не требуется:

```vue
<template>
  <form @submit.prevent="onSubmit">
    <UInput
      v-model="form.values.email"
      name="email"
      label="Email"
      placeholder="Enter email"
    />
    <button 
      type="submit"
      :disabled="!form.meta.value.valid"
    >
      Submit
    </button>
  </form>
</template>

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

### Автономное поле с schema

Можно использовать поле с собственной схемой валидации:

```vue
<template>
  <UInput
    v-model="email"
    name="email"
    :schema="emailSchema"
    label="Email"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useValidationMessageGetter } from '@/validations/utils/getValidationMessage'

const email = ref('')
const { getMessage } = useValidationMessageGetter()

const emailSchema = computed(() => {
  return toTypedSchema(
    yup.object({
      email: yup
        .string()
        .required(getMessage.value('required', { field: 'email' }))
        .email(getMessage.value('email', { field: 'email' })),
    })
  )
})
</script>
```

## Локализация сообщений

Сообщения валидации автоматически локализуются на основе текущей локали пользователя.

### Структура переводов

```ts
// locales/validations/ru.ts
export default {
  messages: {
    required: ({ field }: { field: string }) => `Поле "${field}" обязательно`,
    email: ({ field }: { field: string }) => `Неверный формат email`,
    min: ({ field, length }: { field: string; length: string }) => 
      `Поле "${field}" должно содержать минимум ${length} символов`,
    max: ({ field, length }: { field: string; length: string }) => 
      `Поле "${field}" должно содержать максимум ${length} символов`,
    password_pattern: 'Пароль должен содержать минимум одну заглавную букву и один специальный символ',
    password_confirm: 'Пароли не совпадают',
    greater_than_zero: ({ field }: { field: string }) => 
      `Поле "${field}" должно быть больше нуля`,
  },
}
```

### Использование параметров

```ts
getMessage('required', { field: 'email' })
getMessage('min', { field: 'password', length: '8' })
```

Параметр `field` автоматически локализуется из `locales/*/fields.*`.

## Типизация форм

### Создание типов для формы

```ts
// src/validations/schemas/example.ts
export interface ExampleFormValues {
  email: string
  password: string
  name: string
}
```

### Использование типов

```ts
const { form } = useValidationForm<ExampleFormValues>(createExampleSchema, {
  initialValues: {
    email: '',
    password: '',
    name: '',
  },
})

// Теперь form.values типизирован
form.values.email // string
```

## Обработка ошибок

### Проверка валидности формы

```vue
<script setup lang="ts">
const onSubmit = form.handleSubmit(
  (values) => {
    // Форма валидна
    console.log('Valid values:', values)
  },
  (errors) => {
    // Форма невалидна
    console.log('Validation errors:', errors)
  }
)
</script>
```

### Программная валидация

```ts
// Валидация всех полей
await form.validate()

// Валидация конкретного поля
await form.validateField('email')

// Проверка валидности без валидации
form.meta.value.valid // boolean
```

## Best Practices

1. **Используйте общие схемы** - переиспользуйте `createCommonSchemas`
2. **Типизация** - создавайте типы для значений форм
3. **Локализация** - используйте `getMessage` для всех сообщений
4. **Модульность** - одна схема на форму
5. **Валидация на клиенте** - всегда валидируйте на клиенте перед отправкой
6. **Используйте хуки, а не компоненты** - используйте `useValidationForm` и обычный `<form>`, не используйте компонент `Form` от vee-validate
7. **Проверка валидности** - используйте `form.meta.value.valid` для проверки валидности формы

## Примеры

### Полная форма с валидацией

```vue
<template>
  <form @submit="onSubmit">
    <UInput
      v-model="form.values.email"
      name="email"
      label="Email"
      placeholder="Enter email"
    />
    
    <UInput
      v-model="form.values.password"
      name="password"
      type="password"
      label="Password"
      placeholder="Enter password"
    />
    
    <UInput
      v-model="form.values.passwordConfirm"
      name="passwordConfirm"
      type="password"
      label="Confirm Password"
      placeholder="Confirm password"
    />
    
    <button 
      type="submit"
      :disabled="!form.meta.value.valid"
    >
      Submit
    </button>
  </form>
</template>

<script setup lang="ts">
import { useValidationForm } from '@/shared/composables'
import { createSignUpSchema, type SignUpFormValues } from '@/validations/schemas/auth'

const { form } = useValidationForm<SignUpFormValues>(createSignUpSchema, {
  initialValues: {
    email: '',
    password: '',
    passwordConfirm: '',
  },
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    // Отправка данных
    await submitForm(values)
  } catch (error) {
    // Обработка ошибок
    console.error(error)
  }
})
</script>
```

## Связанные разделы

- [Internationalization](./Internationalization.md) - Локализация сообщений
- [Components](./Components.md) - Компонент UInput
- [Composables](./Composables.md) - useValidationSchema и useValidationForm

