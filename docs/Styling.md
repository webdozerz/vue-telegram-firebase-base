# Styling

Руководство по стилизации в проекте.

## Обзор

Проект использует Sass для стилизации с CSS переменными, миксинами и модульной структурой.

## Структура стилей

```
styles/
├── _variables.sass      # CSS переменные
├── _mixins.sass         # Sass миксины
├── base/               # Базовые стили
│   ├── _reset.sass     # Сброс стилей
│   ├── _typography.sass # Типографика
│   └── base.sass       # Базовые стили
└── styles.sass         # Главный файл
```

## CSS переменные

Все переменные определены в `src/styles/_variables.sass` и доступны глобально.

### Breakpoints

```css
--xs: 0
--sm: 576px
--md: 768px
--lg: 992px
--xl: 1200px
--xxl: 1400px
--xxxl: 1800px
--mega: 2200px
```

### Colors

```css
--color-primary: #42b983
--color-primary-dark: color-mix(in srgb, var(--color-primary) 90%, black)
--color-primary-light: color-mix(in srgb, var(--color-primary) 90%, white)
--color-secondary: #2c3e50
--color-text: #7f8c8d
--color-border: #e1e1e1
--color-shadow: #0000003b
```

### Background Colors

```css
--bg-primary: #ffffff
--bg-filled: #f8f9fa
--bg-disabled: #e9ecef
```

### Border Colors

```css
--border-tertiary: #dee2e6
--border-accent: #adb5bd
--border-error: #dc3545
```

### Text Colors

```css
--text-primary: #495057
--text-secondary: #6c757d
--text-red: #dc3545
```

### Active/Focus Colors

```css
--blue-active: #3b82f6
```

### Spacing

**Числовые суффиксы (рекомендуется):**

```css
--spacing-2: 0.125rem
--spacing-4: 0.25rem
--spacing-6: 0.375rem
--spacing-8: 0.5rem
--spacing-10: 0.625rem
--spacing-12: 0.75rem
--spacing-16: 1rem
--spacing-20: 1.25rem
--spacing-24: 1.5rem
--spacing-32: 2rem
--spacing-48: 3rem
--spacing-64: 4rem
```

**Семантические названия (для обратной совместимости):**

```css
--spacing-xs: var(--spacing-4)      /* 0.25rem */
--spacing-sm: var(--spacing-8)      /* 0.5rem */
--spacing-sm-md: var(--spacing-12)  /* 0.75rem */
--spacing-md: var(--spacing-16)     /* 1rem */
--spacing-md-lg: var(--spacing-24)  /* 1.5rem */
--spacing-lg: var(--spacing-32)     /* 2rem */
--spacing-xl: var(--spacing-48)     /* 3rem */
--spacing-xxl: var(--spacing-64)    /* 4rem */
```

### Padding

**Числовые суффиксы:**

```css
--padding-none: 0
--padding-1: 0.125rem
--padding-2: 0.25rem
--padding-3: 0.375rem
--padding-4: 0.5rem
--padding-5: 0.75rem
--padding-6: 1rem
--padding-7: 1.25rem
--padding-8: 1.5rem
--padding-9: 1.75rem
--padding-10: 2rem
--padding-11: 2.5rem
--padding-12: 3rem
--padding-13: 3.75rem
--padding-14: 5rem
--padding-15: 6.25rem
```

### Typography

**Font Sizes (семантические названия):**

```css
--font-size-h0: 4.125rem
--font-size-h1: 3.5rem
--font-size-h2: 2.75rem
--font-size-h3: 2.25rem
--font-size-h4: 1.75rem
--font-size-subtitle-l: 1.625rem
--font-size-subtitle-m: 1.5rem
--font-size-paragraph-l: 1.25rem
--font-size-paragraph-m: 1.125rem
--font-size-paragraph-s: 1rem
--font-size-paragraph-xs: 0.875rem
--font-size-paragraph-xxs: 0.75rem
```

**Font Sizes (старые переменные для обратной совместимости):**

```css
--font-size-sm: 0.875rem
--font-size-base: 1rem
--font-size-lg: 1.125rem
--font-size-xl: 1.25rem
--font-size-2xl: 1.5rem
```

**Font Family:**

```css
--font-family-base: Helvetica Neue, Helvetica, Arial, sans-serif
```

**Font Weight:**

```css
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

**Line Height:**

```css
--line-height-tight: 1.25
--line-height-normal: 1.5
--line-height-relaxed: 1.75
```

### Borders

**Border Width:**

```css
--border-width-thin: 1px
--border-width-medium: 2px
--border-width-large: 6px
```

**Border Radius (семантические названия):**

```css
--radius-xxxs: 0.375rem
--radius-xxs: 0.5rem
--radius-xs: 0.625rem
--radius-s: 0.75rem
--radius-m: 1rem
--radius-l: 1.25rem
--radius-xl: 1.5rem
--radius-xxl: 2rem
--radius-xxxl: 2.5rem
--radius-max: 9999px
```

**Border Radius (старые переменные для обратной совместимости):**

```css
--border-radius-base: 5px
--border-radius-medium: 8px
--border-radius-large: 12px
--border-radius-full: 50%
```

### Buttons

```css
--button-height-sm: 2rem
--button-height-md: 2.5rem
--button-height-lg: 3rem
--button-padding-x-sm: 0.75rem
--button-padding-x-md: 1rem
--button-padding-x-lg: 1.5rem
--button-padding-y-sm: 0.5rem
--button-padding-y-md: 0.75rem
--button-padding-y-lg: 1rem
```

### Icons

```css
--icon-size-xs: 12px
--icon-size-sm: 16px
--icon-size-md: 20px
--icon-size-lg: 24px
--icon-size-xl: 32px
```

### Opacity

```css
--opacity-disabled: 0.6
--opacity-full: 1
```

### Container

```css
--container-max-width: 1200px
```

## Единицы измерения: rem и px

В проекте используются две единицы измерения: `rem` и `px`. Важно понимать, когда использовать каждую из них.

### Когда использовать rem

Используйте `rem` для размеров, которые должны масштабироваться относительно базового размера шрифта пользователя. Это обеспечивает лучшую доступность и поддержку пользовательских настроек браузера.

**Используйте rem для:**

- **Spacing (отступы)** - padding, margin, gap
  ```sass
  padding: var(--spacing-md)  // 1rem
  margin-bottom: var(--spacing-lg)  // 2rem
  gap: var(--spacing-sm)  // 0.5rem
  ```

- **Typography (типографика)** - font-size, line-height
  ```sass
  font-size: var(--font-size-lg)  // 1.125rem
  line-height: var(--line-height-normal)  // 1.5
  ```

- **Размеры компонентов** - высота кнопок, интерактивных элементов
  ```sass
  height: var(--button-height-md)  // 2.5rem
  padding: var(--button-padding-y-md) var(--button-padding-x-md)
  ```

- **Контейнеры и layout** - ширина контейнеров, размеры секций
  ```sass
  max-width: var(--container-max-width)
  min-height: 20rem
  ```

**Преимущества rem:**
- Масштабируется относительно настроек пользователя
- Улучшает доступность
- Единообразное масштабирование всего интерфейса

### Когда использовать px

Используйте `px` для размеров, которые должны оставаться фиксированными независимо от настроек пользователя.

**Используйте px для:**

- **Breakpoints (точки останова)** - медиа-запросы
  ```sass
  @media (max-width: var(--md))  // 768px
  @media (min-width: var(--lg))  // 992px
  ```

- **Borders (границы)** - толщина границ
  ```sass
  border-width: var(--border-width-thin)  // 1px
  border-width: var(--border-width-medium)  // 2px
  ```

- **Border radius (скругления)** - радиус скругления углов
  ```sass
  border-radius: var(--border-radius-base)  // 5px
  border-radius: var(--border-radius-medium)  // 8px
  border-radius: var(--border-radius-full)  // 50%
  ```

- **Icons (иконки)** - размеры иконок
  ```sass
  width: var(--icon-size-md)  // 20px
  height: var(--icon-size-lg)  // 24px
  ```

- **Тонкие линии и разделители** - 1px разделители, подчеркивания
  ```sass
  border-bottom: 1px solid var(--color-border)
  box-shadow: 0 1px 3px var(--color-shadow)
  ```

**Преимущества px:**
- Точный контроль над размером
- Предсказуемое поведение
- Подходит для визуальных элементов, которые не должны масштабироваться

### Правила выбора

1. **Масштабируемые элементы** → используйте `rem`
   - Текст, отступы, размеры компонентов

2. **Фиксированные элементы** → используйте `px`
   - Границы, скругления, иконки, breakpoints

3. **Смешанное использование** - допустимо в одном компоненте:
   ```sass
   .my-component
     padding: var(--spacing-md)  // rem - масштабируется
     border: var(--border-width-thin) solid var(--color-border)  // px - фиксированная
     border-radius: var(--border-radius-base)  // px - фиксированная
   ```

### Примеры правильного использования

```sass
// ✅ Правильно: rem для spacing и typography
.card
  padding: var(--spacing-md)  // rem
  margin-bottom: var(--spacing-lg)  // rem
  font-size: var(--font-size-base)  // rem
  
  &__title
    font-size: var(--font-size-xl)  // rem
    margin-bottom: var(--spacing-sm)  // rem

// ✅ Правильно: px для borders и radius
.button
  border: var(--border-width-thin) solid var(--color-primary)  // px
  border-radius: var(--border-radius-base)  // px
  padding: var(--button-padding-y-md) var(--button-padding-x-md)  // rem

// ✅ Правильно: px для иконок
.icon
  width: var(--icon-size-md)  // px
  height: var(--icon-size-md)  // px

// ❌ Неправильно: хардкод значения
.bad-example
  padding: 10px  // ❌ лучше использовать var(--spacing-md)
  font-size: 16px  // ❌ лучше использовать var(--font-size-base)
  color: #42b983  // ❌ лучше использовать var(--color-primary)
  background: white  // ❌ лучше использовать var(--bg-primary)
  opacity: 0.6  // ❌ лучше использовать var(--opacity-disabled)
  font-weight: 600  // ❌ лучше использовать var(--font-weight-semibold)
  box-shadow: 0 0 0 0.2rem rgba(59, 130, 246, 0.2)  // ❌ лучше использовать color-mix
```

## Использование переменных

### В Sass

```sass
.my-component
  color: var(--color-primary)
  padding: var(--spacing-md)
  border-radius: var(--border-radius-base)
```

### В компонентах Vue

```vue
<style lang="sass" scoped>
.my-component
  color: var(--color-primary)
  padding: var(--spacing-md)
</style>
```

## Миксины

Доступные миксины в `src/styles/_mixins.sass`:

### flex-center

Центрирование контента:

```sass
.my-component
  @include flex-center
```

### flex-between

Распределение пространства между элементами:

```sass
.my-component
  @include flex-between
```

### responsive

Медиа-запросы:

```sass
.my-component
  padding: var(--spacing-md)
  
  @include responsive(var(--md))
    padding: var(--spacing-sm)
```

### box-shadow

Тень по умолчанию:

```sass
.my-component
  @include box-shadow
```

## Стилизация компонентов

### Структура файлов компонента

```
component/
├── Component.vue
└── Component.sass
```

### Пример компонента

```vue
<template>
  <div class="my-component">
    <h2 class="my-component__title">Title</h2>
    <p class="my-component__text">Text</p>
  </div>
</template>

<style lang="sass" scoped>
@use './MyComponent'

// Или если файл называется Component.sass
@use './Component'
</style>
```

### BEM методология

Используйте BEM для именования классов:

```sass
// Block
.my-component
  padding: var(--spacing-md)

  // Element
  &__title
    font-size: var(--font-size-xl)
    color: var(--color-primary)

  &__text
    color: var(--color-text)

  // Modifier
  &_large
    padding: var(--spacing-lg)

  &__title_highlighted
    font-weight: var(--font-weight-bold)
```

## Глобальные стили

### Автоматический импорт переменных

Переменные автоматически импортируются во все Sass файлы через конфигурацию Vite:

```sass
// В любом компоненте доступны переменные
.my-component
  color: var(--color-primary)
  // Переменные доступны без импорта
```

### Базовые стили

Базовые стили определены в `src/styles/base/`:

- `_reset.sass` - Сброс стилей браузера
- `_typography.sass` - Базовые стили типографики
- `base.sass` - Общие базовые стили

## Responsive дизайн

### Использование breakpoints

```sass
.my-component
  padding: var(--spacing-md)
  
  @media (max-width: var(--md))
    padding: var(--spacing-sm)
  
  @media (min-width: var(--lg))
    padding: var(--spacing-lg)
```

### С миксином responsive

```sass
.my-component
  padding: var(--spacing-md)
  
  @include responsive(var(--md))
    padding: var(--spacing-sm)
```

## Использование color-mix для RGBA значений

Для создания цветов с прозрачностью используйте `color-mix` с переменными:

```sass
// ✅ Правильно: использование color-mix для теней и прозрачности
.my-component
  box-shadow: 0 0 0 0.2rem color-mix(in srgb, var(--blue-active) 20%, transparent)
  
  &_error
    box-shadow: 0 0 0 0.2rem color-mix(in srgb, var(--border-error) 20%, transparent)
```

## Использование calc() для вычисляемых значений

Для значений, которые не имеют точной переменной, используйте `calc()` с существующими переменными:

```sass
// ✅ Правильно: использование calc() для вычисляемых значений
.my-component
  width: calc(var(--spacing-48) * 6.25)  // примерно 300px
  max-width: calc(var(--spacing-64) * 7.5)  // примерно 30rem
```

**Важно:** Используйте ближайшие по значению переменные, так как верстка примерная.

## Best Practices

1. **Используйте CSS переменные** - для всех значений используйте переменные из `_variables.sass`
2. **Никогда не используйте хардкод значения** - цвета, размеры, отступы должны быть через переменные
3. **Используйте color-mix для RGBA** - вместо `rgba()` используйте `color-mix(in srgb, var(--color) X%, transparent)`
4. **Используйте calc() для вычисляемых значений** - если точной переменной нет, используйте calc() с ближайшими переменными
5. **BEM методология** - используйте BEM для именования классов
6. **Scoped стили** - используйте `scoped` для стилей компонентов
7. **Модульность** - отдельный файл стилей для каждого компонента
8. **Миксины** - используйте миксины для переиспользования кода
9. **Проверяйте доступные переменные** - перед созданием новых переменных проверьте `_variables.sass`
10. **Используйте семантические названия** - переменные должны отражать их назначение

## Примеры

### Полный пример компонента

```vue
<template>
  <div class="card">
    <div class="card__header">
      <h3 class="card__title">{{ title }}</h3>
    </div>
    <div class="card__body">
      <p class="card__text">{{ text }}</p>
    </div>
    <div class="card__footer">
      <button class="card__button">Action</button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  text: string
}>()
</script>

<style lang="sass" scoped>
@use './Card'

.card
  background: white
  border-radius: var(--border-radius-medium)
  padding: var(--spacing-md)
  box-shadow: 0 2px 10px var(--color-shadow)
  
  &__header
    margin-bottom: var(--spacing-md)
  
  &__title
    font-size: var(--font-size-xl)
    font-weight: var(--font-weight-semibold)
    color: var(--color-primary)
  
  &__body
    margin-bottom: var(--spacing-md)
  
  &__text
    color: var(--color-text)
    line-height: var(--line-height-relaxed)
  
  &__footer
    @include flex-between
  
  &__button
    padding: var(--button-padding-y-md) var(--button-padding-x-md)
    background: var(--color-primary)
    color: var(--bg-primary)
    border: none
    border-radius: var(--border-radius-base)
    cursor: pointer
    
    &:hover
      background: var(--color-primary-dark)
    
    &:disabled
      opacity: var(--opacity-disabled)
      cursor: not-allowed
</style>
```

### Responsive компонент

```sass
.responsive-component
  padding: var(--spacing-lg)
  
  @include responsive(var(--lg))
    padding: var(--spacing-md)
  
  @include responsive(var(--md))
    padding: var(--spacing-sm)
  
  &__grid
    display: grid
    grid-template-columns: repeat(3, 1fr)
    gap: var(--spacing-md)
    
    @include responsive(var(--md))
      grid-template-columns: repeat(2, 1fr)
    
    @include responsive(var(--sm))
      grid-template-columns: 1fr
```

## Связанные разделы

- [Components](./Components.md) - Создание компонентов
- [Architecture](./Architecture.md) - Структура проекта

