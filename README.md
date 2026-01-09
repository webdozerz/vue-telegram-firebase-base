# Vue Telegram Firebase Base

Базовый шаблон проекта для разработки приложений на Vue 3 с интеграцией Telegram WebApp, Firebase и Vercel.

## 🚀 Технологии

- **Vue 3** - Progressive JavaScript Framework
- **TypeScript** - Типизированный JavaScript
- **Vite** - Сборщик и dev-сервер
- **Vue Router** - Маршрутизация
- **Pinia** - Управление состоянием
- **TanStack Query** - Управление серверным состоянием
- **PrimeVue** - UI компоненты
- **Vee-Validate** - Валидация форм
- **Vue I18n** - Интернационализация
- **Firebase** - Backend-as-a-Service (Firestore, Auth)
- **Vercel** - Хостинг и Serverless Functions
- **Telegram WebApp** - Интеграция с Telegram Mini Apps

## 📋 Требования

- Node.js >= 22.16.0
- pnpm (рекомендуется) или npm

## 🛠️ Установка

1. Клонируйте репозиторий:
```bash
git clone https://github.com/webdozerz/vue-telegram-firebase-base.git
cd vue-telegram-firebase-base
```

2. Установите зависимости:
```bash
pnpm install
```

3. Создайте файл `.env.local` в корне проекта:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_API_BASE_URL=https://your-app.vercel.app
VITE_API_TIMEOUT=30000
VITE_WITH_CREDENTIALS=true
```

4. Запустите dev-сервер:
```bash
pnpm dev
```

## 📁 Структура проекта

```
src/
├── api/                    # API сервисы
│   ├── instance.ts         # Конфигурация API инстанса
│   └── services/           # API сервисы по модулям
│       ├── auth.ts         # Авторизация
│       └── example/        # Пример API сервиса
├── config/                 # Конфигурация
│   ├── env.ts             # Переменные окружения
│   └── firebase.ts        # Firebase конфигурация
├── layouts/                # Layout компоненты
├── pages/                  # Страницы приложения
│   └── index/             # Главная страница
├── plugins/                # Vue плагины
│   ├── i18n/              # Интернационализация
│   ├── primevue/          # PrimeVue
│   └── vee-validate/      # Валидация
├── router/                 # Маршрутизация
├── shared/                 # Общие компоненты и утилиты
│   ├── composables/       # Vue composables
│   ├── components/        # Переиспользуемые компоненты
│   ├── constants/         # Константы
│   ├── types/             # TypeScript типы
│   ├── ui/                # UI компоненты
│   └── utils/             # Утилиты
├── stores/                 # Pinia stores
├── styles/                 # Глобальные стили
└── validations/            # Схемы валидации
```

## 🔧 Разработка

### Создание API сервиса

1. Создайте папку в `src/api/services/{module}/`
2. Создайте `types.ts` с типами данных
3. Создайте `index.ts` с методами API используя `apiWrapper`
4. Зарегистрируйте сервис в `src/api/services/index.ts`

Пример:
```typescript
// src/api/services/example/types.ts
export interface IExample {
  id: string
  name: string
}

// src/api/services/example/index.ts
import { DefaultAPI } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

const { get, post } = apiWrapper(DefaultAPI)

const Example = {
  getExamples(): Promise<IExample[]> {
    return get('examples')
  }
}

export default Example
```

### Создание страницы

1. Создайте компонент в `src/pages/{module}/`
2. Добавьте маршрут в `src/router/modules/app.ts`
3. Используйте layout через meta: `{ layout: 'LayoutMain' }`

### Использование TanStack Query

```typescript
import { useQuery } from '@tanstack/vue-query'
import { Example } from '@/api/services'

const { data, isLoading } = useQuery({
  queryKey: ['examples'],
  queryFn: () => Example.getExamples(),
  staleTime: 2 * 60 * 1000
})
```

## 🌐 Деплой

### Vercel

1. Подключите репозиторий к Vercel
2. Настройте переменные окружения в Vercel Dashboard
3. Деплой произойдет автоматически при push в main ветку

### Firebase

```bash
# Деплой Firestore Rules
pnpm firebase:deploy:rules

# Деплой Firestore Indexes
pnpm firebase:deploy:indexes

# Деплой всего Firestore
pnpm firebase:deploy:firestore
```

## 📚 Документация

Подробная документация находится в папке `docs/`:

- [Getting Started](docs/Getting-Started.md)
- [Architecture](docs/Architecture.md)
- [API](docs/API.md)
- [Development](docs/Development.md)
- [Routing](docs/Routing.md)
- [State Management](docs/State-Management.md)
- [Styling](docs/Styling.md)
- [Validation](docs/Validation.md)

## 🎯 Особенности

- ✅ TypeScript из коробки
- ✅ Полная типизация API запросов
- ✅ Интеграция с Telegram WebApp
- ✅ Firebase Authentication через Telegram
- ✅ Serverless Functions на Vercel
- ✅ Интернационализация (i18n)
- ✅ Валидация форм
- ✅ Готовые UI компоненты
- ✅ ESLint + Prettier
- ✅ Husky для git hooks

## 📝 Лицензия

MIT

## 🤝 Вклад

Приветствуются любые улучшения! Создавайте Issues и Pull Requests.
