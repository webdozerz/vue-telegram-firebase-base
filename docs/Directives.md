# Directives

Руководство по использованию кастомных директив Vue.

## Обзор

Проект включает кастомные директивы Vue для расширения функциональности компонентов. Все директивы находятся в `src/directives/`.

## Доступные директивы

### vFade

Директива для плавного появления/исчезновения элементов.

#### Базовое использование

```vue
<template>
  <div v-fade="isVisible">
    Content that fades in/out
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isVisible = ref(true)
</script>
```

#### С опциями

```vue
<template>
  <div v-fade="{ 
    duration: 500, 
    delay: 100,
    opacity: 0.5 
  }">
    Content with custom fade options
  </div>
</template>
```

#### Опции vFade

```ts
interface IFadeOptions {
  duration?: number  // Длительность анимации в мс (по умолчанию: 300)
  delay?: number     // Задержка перед анимацией в мс (по умолчанию: 0)
  opacity?: number   // Целевая прозрачность (по умолчанию: 1)
}
```

#### Примеры

```vue
<template>
  <!-- Простое использование -->
  <div v-fade="show">
    Show/hide content
  </div>
  
  <!-- С настройками -->
  <div v-fade="{ duration: 1000, delay: 200 }">
    Slow fade animation
  </div>
  
  <!-- С частичной прозрачностью -->
  <div v-fade="{ opacity: 0.7 }">
    Semi-transparent content
  </div>
  
  <!-- Условное отображение -->
  <div v-if="isVisible" v-fade="true">
    Conditional fade
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const show = ref(true)
const isVisible = ref(true)
</script>
```

### vFocus

Директива для автоматической фокусировки на элементе.

#### Базовое использование

```vue
<template>
  <input v-focus="shouldFocus" />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const shouldFocus = ref(true)
</script>
```

#### Примеры

```vue
<template>
  <!-- Автофокус при монтировании -->
  <input v-focus="true" placeholder="Auto-focused" />
  
  <!-- Условный фокус -->
  <input v-focus="isFocused" placeholder="Conditional focus" />
  
  <!-- Фокус при открытии модального окна -->
  <div v-if="isModalOpen">
    <input v-focus="isModalOpen" placeholder="Focused when modal opens" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const isFocused = ref(false)
const isModalOpen = ref(false)

const openModal = () => {
  isModalOpen.value = true
  // Фокус автоматически установится на input
}
</script>
```

## Регистрация директив

Директивы автоматически регистрируются в `src/main.ts`:

```ts
import directives from '@/directives'
app.use(directives)
```

## Создание собственной директивы

### Базовый пример

```ts
// src/directives/example/vExample.ts
import type { DirectiveBinding } from 'vue'

export const vExample = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    // Логика при монтировании
    console.log('Element mounted:', binding.value)
  },
  
  updated(el: HTMLElement, binding: DirectiveBinding) {
    // Логика при обновлении
    console.log('Element updated:', binding.value)
  },
  
  unmounted(el: HTMLElement) {
    // Логика при размонтировании
    console.log('Element unmounted')
  },
}
```

### Регистрация директивы

```ts
// src/directives/index.ts
import { vExample } from './example/vExample'

export default {
  install(app: App) {
    app.directive('example', vExample)
    // Другие директивы...
  },
}
```

### Использование

```vue
<template>
  <div v-example="value">
    Content
  </div>
</template>
```

## Best Practices

1. **Типизация** - типизируйте параметры директивы
2. **Производительность** - избегайте тяжелых операций в директивах
3. **Очистка** - очищайте слушатели событий в `unmounted`
4. **Документация** - документируйте параметры директивы
5. **Тестирование** - тестируйте директивы отдельно

## Примеры

### Директива для клика вне элемента

```ts
// src/directives/click-outside/vClickOutside.ts
import type { DirectiveBinding } from 'vue'

export const vClickOutside = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const handler = (event: MouseEvent) => {
      if (!el.contains(event.target as Node)) {
        binding.value(event)
      }
    }
    
    document.addEventListener('click', handler)
    el._clickOutsideHandler = handler
  },
  
  unmounted(el: HTMLElement & { _clickOutsideHandler?: (event: MouseEvent) => void }) {
    if (el._clickOutsideHandler) {
      document.removeEventListener('click', el._clickOutsideHandler)
    }
  },
}
```

### Использование

```vue
<template>
  <div v-click-outside="handleClickOutside">
    <button @click="showMenu = !showMenu">Menu</button>
    <div v-if="showMenu">
      Menu content
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const showMenu = ref(false)

const handleClickOutside = () => {
  showMenu.value = false
}
</script>
```

### Директива для tooltip

```ts
// src/directives/tooltip/vTooltip.ts
import type { DirectiveBinding } from 'vue'

export const vTooltip = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string>) {
    const tooltip = document.createElement('div')
    tooltip.className = 'tooltip'
    tooltip.textContent = binding.value
    tooltip.style.display = 'none'
    document.body.appendChild(tooltip)
    
    el._tooltip = tooltip
    
    el.addEventListener('mouseenter', () => {
      const rect = el.getBoundingClientRect()
      tooltip.style.display = 'block'
      tooltip.style.left = `${rect.left + rect.width / 2}px`
      tooltip.style.top = `${rect.top - 10}px`
    })
    
    el.addEventListener('mouseleave', () => {
      tooltip.style.display = 'none'
    })
  },
  
  updated(el: HTMLElement, binding: DirectiveBinding<string>) {
    if (el._tooltip) {
      el._tooltip.textContent = binding.value
    }
  },
  
  unmounted(el: HTMLElement & { _tooltip?: HTMLDivElement }) {
    if (el._tooltip) {
      document.body.removeChild(el._tooltip)
    }
  },
}
```

## Связанные разделы

- [Components](./Components.md) - Использование директив в компонентах
- [Architecture](./Architecture.md) - Структура проекта

