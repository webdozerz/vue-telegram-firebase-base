# Getting Started

Руководство по быстрому старту работы с проектом.

## Требования

Перед началом работы убедитесь, что у вас установлены:

- **Node.js** >= 22.16.0
- **pnpm** >= 9.15.1

### Проверка версий

```sh
node --version
pnpm --version
```

### Установка pnpm

Если pnpm не установлен:

```sh
npm install -g pnpm
```

## Установка проекта

### 1. Клонирование репозитория

```sh
git clone <repository-url>
cd starter-kit-vue
```

### 2. Установка зависимостей

```sh
pnpm install
```

## Настройка окружения

### Переменные окружения

Создайте файл `.env` в корне проекта на основе `.env.example`:

```sh
cp .env.example .env
```

Основные переменные окружения:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_TIMEOUT=30000
VITE_ENABLE_CREDENTIALS=true
VITE_APP_TITLE=Starter Kit
VITE_APP_VERSION=0.0.0
```

Подробнее о переменных окружения см. [Deployment Guide](./Deployment.md#переменные-окружения).

## Запуск проекта

### Режим разработки

```sh
pnpm dev
```

Приложение будет доступно на http://localhost:5173

### Предпросмотр production сборки

```sh
pnpm build
pnpm preview
```

## Первые шаги

### Структура проекта

Ознакомьтесь со структурой проекта в [Architecture Guide](./Architecture.md).

### Создание страницы

1. Создайте компонент страницы в `src/pages/`
2. Добавьте маршрут в `src/router/modules/`
3. Обновите роутер в `src/router/index.ts`

Подробнее см. [Routing Guide](./Routing.md).

### Работа с API

Настройте API сервисы в `src/api/services/`.

Подробнее см. [API Guide](./API.md).

### Интернационализация

Добавьте переводы в `src/locales/`.

Подробнее см. [Internationalization Guide](./Internationalization.md).

## Следующие шаги

- [Architecture](./Architecture.md) - Изучите структуру проекта
- [Development](./Development.md) - Настройка окружения разработки
- [Components](./Components.md) - Создание компонентов
- [Routing](./Routing.md) - Настройка маршрутизации
- [State Management](./State-Management.md) - Управление состоянием

