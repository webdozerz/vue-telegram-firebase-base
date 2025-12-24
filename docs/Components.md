# Components

Руководство по созданию и использованию компонентов в проекте.

## Обзор

Проект использует Vue 3 Composition API для всех компонентов. Компоненты автоматически импортируются через `unplugin-vue-components`.

## Структура компонентов

### UI компоненты

UI компоненты находятся в `src/shared/ui/`:

```
shared/ui/
└── input/
    ├── UInput.vue
    ├── UInput.sass
    ├── UPasswordHelp.vue
    └── types.ts
```

**Правило именования:** Префикс `U` для UI компонентов (например, `UInput`, `UButton`).

### Компоненты страниц

Компоненты страниц находятся в `src/pages/`:

```
pages/
└── home/
    ├── QHome.vue
    └── QHome.sass
```

**Правило именования:** Префикс `Q` для компонентов страниц (например, `QHome`, `QAuth`).

### Layout компоненты

Layout компоненты находятся в `src/layouts/`:

```
layouts/
├── LayoutMain.vue
├── LayoutMain.sass
├── LayoutGuest.vue
└── LayoutGuest.sass
```

**Правило именования:** Префикс `Layout` для layout компонентов (например, `LayoutMain`, `LayoutGuest`).

## Создание компонента

### Базовый компонент

```vue
<template>
  <div class="my-component">
    <h2>{{ title }}</h2>
    <p>{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<style lang="sass" scoped>
@use './MyComponent'

.my-component
  padding: var(--spacing-md)
</style>
```

### Компонент с событиями

```vue
<template>
  <button 
    class="my-button"
    @click="handleClick"
  >
    {{ label }}
  </button>
</template>

<script setup lang="ts">
defineProps<{
  label: string
}>()

const emit = defineEmits<{
  click: [value: string]
}>()

const handleClick = () => {
  emit('click', 'button clicked')
}
</script>
```

### Компонент с v-model

```vue
<template>
  <input
    :value="modelValue"
    @input="handleInput"
    class="my-input"
  />
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const handleInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
}
</script>
```

## UInput компонент

Готовый компонент для работы с формами:

### Базовое использование

```vue
<template>
  <UInput
    v-model="email"
    name="email"
    label="Email"
    placeholder="Enter email"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const email = ref('')
</script>
```

### С валидацией

```vue
<template>
  <UInput
    v-model="form.values.email"
    name="email"
    label="Email"
    :schema="emailSchema"
  />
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
</script>
```

### Пропсы UInput

```ts
interface IInputProps {
  modelValue?: string
  name: string
  label?: string
  placeholder?: string
  type?: 'text' | 'password' | 'email' | 'number' | 'numbers'
  leftIcon?: string
  rightIcon?: string
  helperText?: string
  disabled?: boolean
  rules?: string
  schema?: any
  enabledErrors?: boolean
  isInteger?: boolean
  passwordHelp?: {
    title: string
    rules: Array<{ text: string; valid: boolean }>
  } | null
}
```

## PrimeVue компоненты

PrimeVue компоненты автоматически импортируются и доступны без явного импорта:

```vue
<template>
  <Button label="Click me" @click="handleClick" />
  <InputText v-model="value" />
  <DataTable :value="data" />
</template>
```

Подробнее: [PrimeVue Documentation](https://primevue.org/)

## Auto-import компонентов

Компоненты автоматически импортируются из:
- `src/shared/ui/`
- `src/pages/`
- `src/layouts/`
- PrimeVue компоненты

Не нужно явно импортировать:

```vue
<template>
  <!-- Автоматически импортирован -->
  <UInput v-model="value" />
  <Button label="Click" />
</template>
```

## Slots

### Базовый slot

```vue
<!-- MyComponent.vue -->
<template>
  <div class="my-component">
    <slot />
  </div>
</template>

<!-- Использование -->
<MyComponent>
  <p>Content</p>
</MyComponent>
```

### Именованные slots

```vue
<!-- MyComponent.vue -->
<template>
  <div class="my-component">
    <header>
      <slot name="header" />
    </header>
    <main>
      <slot name="default" />
    </main>
    <footer>
      <slot name="footer" />
    </footer>
  </div>
</template>

<!-- Использование -->
<MyComponent>
  <template #header>
    <h1>Header</h1>
  </template>
  <p>Main content</p>
  <template #footer>
    <p>Footer</p>
  </template>
</MyComponent>
```

### Scoped slots

```vue
<!-- MyComponent.vue -->
<template>
  <div class="my-component">
    <slot :item="item" :index="index" />
  </div>
</template>

<script setup lang="ts">
const item = ref('Item')
const index = ref(0)
</script>

<!-- Использование -->
<MyComponent>
  <template #default="{ item, index }">
    <p>{{ index }}: {{ item }}</p>
  </template>
</MyComponent>
```

## Composables в компонентах

Используйте composables для логики:

```vue
<script setup lang="ts">
import { useI18n } from '@/shared/composables'
import { useAuthStore } from '@/stores'

const { t } = useI18n()
const authStore = useAuthStore()
</script>
```

## Best Practices

1. **Composition API** - используйте `<script setup>`
2. **Типизация** - типизируйте все props и emits
3. **Scoped стили** - используйте `scoped` для изоляции стилей
4. **Отдельный файл стилей** - создавайте отдельный `.sass` файл для стилей
5. **Именование** - следуйте правилам именования (U, Q, Layout)
6. **Переиспользование** - выносите общую логику в composables

## Примеры

### Полный пример компонента

```vue
<template>
  <div class="user-card">
    <div class="user-card__avatar">
      <img :src="user.avatar" :alt="user.name" />
    </div>
    <div class="user-card__info">
      <h3 class="user-card__name">{{ user.name }}</h3>
      <p class="user-card__email">{{ user.email }}</p>
    </div>
    <div class="user-card__actions">
      <Button 
        label="Edit" 
        @click="handleEdit"
      />
      <Button 
        label="Delete" 
        severity="danger"
        @click="handleDelete"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from '@/shared/composables'

interface User {
  id: string
  name: string
  email: string
  avatar: string
}

const props = defineProps<{
  user: User
}>()

const emit = defineEmits<{
  edit: [user: User]
  delete: [id: string]
}>()

const { showSuccess } = useToast()

const handleEdit = () => {
  emit('edit', props.user)
}

const handleDelete = () => {
  emit('delete', props.user.id)
  showSuccess('User deleted')
}
</script>

<style lang="sass" scoped>
@use './UserCard'

.user-card
  display: flex
  align-items: center
  padding: var(--spacing-md)
  border-radius: var(--border-radius-medium)
  background: white
  box-shadow: 0 2px 10px var(--color-shadow)
  
  &__avatar
    width: 48px
    height: 48px
    border-radius: var(--border-radius-full)
    overflow: hidden
    margin-right: var(--spacing-md)
    
    img
      width: 100%
      height: 100%
      object-fit: cover
  
  &__info
    flex: 1
  
  &__name
    font-size: var(--font-size-lg)
    font-weight: var(--font-weight-semibold)
    margin-bottom: var(--spacing-xs)
  
  &__email
    color: var(--color-text)
    font-size: var(--font-size-sm)
  
  &__actions
    display: flex
    gap: var(--spacing-sm)
</style>
```

## Связанные разделы

- [Styling](./Styling.md) - Стилизация компонентов
- [Composables](./Composables.md) - Использование composables
- [Architecture](./Architecture.md) - Структура проекта

