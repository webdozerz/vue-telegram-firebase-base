# Архитектура проекта PPHub

## Обзор

PPHub - это платформа для публикации и обмена проектами пользователей с системой рейтингов, лайков и комментариев. Проект построен на Nuxt 3 с использованием Firebase Firestore в качестве базы данных и интегрирован с Telegram Web App.

## Технический стек

- **Frontend:** Nuxt 3, Vue 3, Nuxt UI
- **Backend:** Nuxt Server API (Nitro)
- **Database:** Firebase Firestore
- **Auth:** Firebase Auth + Telegram Web App
- **Deployment:** Vercel

## Структура страниц

### 1. Главная страница (Топ проектов) - `/`

**Текущее состояние:** `app/pages/index.vue` - список проектов с сортировкой

**Целевое состояние:**

- Переименовать страницу в "Топ проектов" или "Популярные проекты"
- Отображение топ проектов по лайкам (по умолчанию)
- Поиск проектов по:
  - Тегам (фильтрация)
  - Названию (текстовый поиск)
  - Рейтингу (сортировка)
- Сортировка: новые, популярные (по лайкам), лучшие (по среднему рейтингу)

**Компоненты:**

- `ProjectList` (`app/components/ProjectList.vue`) - список проектов с пагинацией
- `ProjectCard` (`app/components/ProjectCard.vue`) - карточка проекта
- Новый компонент поиска/фильтров (планируется)

**API:**

- `GET /api/projects` - уже существует, поддерживает фильтрацию по тегам и сортировку
  - Query параметры:
    - `tags` - фильтрация по тегам (строка с запятыми)
    - `sort` - сортировка: `popular`, `best`, `newest`
    - `page` - номер страницы
    - `limit` - количество элементов на странице
    - `startAfter` - cursor для пагинации

### 2. Страница пользователей - `/users` (новая)

**Текущее состояние:** Отсутствует

**Целевое состояние:**

- Список всех пользователей
- Отображение рейтинга пользователя (сумма лайков всех его проектов)
- Сортировка по рейтингу
- При клике на пользователя - переход на страницу его проектов

**Компоненты:**

- Новый компонент `UserList` (`app/components/UserList.vue`) - список пользователей
- Новый компонент `UserCard` (`app/components/UserCard.vue`) - карточка пользователя

**API:**

- `GET /api/users` - уже существует
  - Query параметры:
    - `page` - номер страницы
    - `limit` - количество элементов на странице
    - `startAfter` - cursor для пагинации
- Новый endpoint `GET /api/users/:userId/stats` - для получения статистики пользователя (сумма лайков)

### 3. Страница проектов пользователя - `/users/:userId` (новая)

**Текущее состояние:** API endpoint существует (`/api/projects/user/:userId`), но страницы нет

**Целевое состояние:**

- Список проектов конкретного пользователя
- Краткая информация о каждом проекте
- Сортировка проектов пользователя

**Компоненты:**

- `ProjectList` с пропсом `userId` - уже поддерживается
- `UserProfile` (`app/components/UserProfile.vue`) - уже существует, можно переиспользовать

**API:**

- `GET /api/projects/user/:userId` - уже существует
  - Query параметры аналогичны `/api/projects`

### 4. Профиль - `/profile`

**Текущее состояние:** `app/pages/profile.vue` - отображение профиля текущего пользователя

**Целевое состояние:**

- Список проектов текущего пользователя
- Добавление нового проекта (форма создания проекта)
- Редактирование профиля (опционально)

**Компоненты:**

- `UserProfile` (`app/components/UserProfile.vue`) - уже существует
- `ProjectList` с пропсом `userId` - уже поддерживается
- Новый компонент `ProjectForm` (`app/components/ProjectForm.vue`) - форма создания/редактирования проекта

**API:**

- `GET /api/projects/user/:userId` - уже существует
- `POST /api/projects` - уже существует
  - Body: `CreateProjectInput` (title, description, demo_url, repo_url, tags)

## Навигация

**Текущее состояние:** `BottomNavigation` (`app/components/BottomNavigation.vue`) с двумя пунктами (Главная, Профиль)

**Целевое состояние:**

- Добавить третий пункт "Пользователи" в навигацию
- Обновить маршруты

## Структура данных

### Firestore Collections

#### `users`

```typescript
{
  id: string
  telegram_id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  tech_stack: string[] | null
  created_at: string
}
```

#### `projects`

```typescript
{
  id: string
  owner_id: string // DocumentReference to users
  title: string | null
  description: string | null
  demo_url: string | null
  repo_url: string | null
  tags: string[] | null
  score_avg: number | null // средний рейтинг
  score_count: number | null // количество лайков
  created_at: string
}
```

#### `likes`

```typescript
{
  id: string;
  project_id: string; // DocumentReference to projects
  user_id: string; // DocumentReference to users
  created_at: string | null;
}
```

#### `ratings`

```typescript
{
  id: string;
  project_id: string | null; // DocumentReference to projects
  user_id: string | null; // DocumentReference to users
  score: number | null;
  comment: string | null;
  created_at: string;
}
```

#### `views`

```typescript
{
  id: string;
  project_id: string; // DocumentReference to projects
  user_id: string | null; // DocumentReference to users (nullable для анонимных просмотров)
  ip_hash: string | null;
  viewed_at: string | null;
}
```

#### `comments`

```typescript
{
  id: string;
  project_id: string; // DocumentReference to projects
  user_id: string; // DocumentReference to users
  parent_id: string | null; // DocumentReference to comments (для вложенных комментариев)
  content: string;
  created_at: string | null;
  updated_at: string | null;
}
```

_Примечание: комментарии пока не используются в текущей версии_

## API Endpoints

### Проекты

- `GET /api/projects` - список всех проектов
- `GET /api/projects/user/:userId` - проекты конкретного пользователя
- `POST /api/projects` - создание нового проекта (требует аутентификации)

### Пользователи

- `GET /api/users` - список всех пользователей
- `GET /api/users/:userId/stats` - статистика пользователя (планируется)

### Лайки

- `GET /api/likes` - список лайков
  - Query: `project_id`, `user_id`

### Рейтинги

- `GET /api/ratings` - список рейтингов
  - Query: `project_id`, `user_id`

### Просмотры

- `GET /api/views` - список просмотров
  - Query: `project_id`

### Аутентификация

- `POST /api/auth/login` - вход через Telegram
- `GET /api/auth/me` - получение текущего пользователя

## Композаблы (Composables)

### `useAuth` (`composables/useAuth.ts`)

Управление аутентификацией пользователя

### `useProjects` (`composables/useProjects.ts`)

Работа с проектами:

- `fetchProjects(query)` - получение списка проектов
- `fetchUserProjects(userId, query)` - получение проектов пользователя

### `useUserProfile` (`composables/useUserProfile.ts`)

Работа с профилями пользователей:

- `fetchUser(userId)` - получение пользователя
- `fetchUsers(query)` - получение списка пользователей

### `useTelegram` (`composables/useTelegram.ts`)

Интеграция с Telegram Web App

## Предложения по улучшению

### 1. Рейтинг пользователя

- Вычислять как сумму `score_count` (количество лайков) всех проектов пользователя
- Можно добавить вычисляемое поле в API или вычислять на клиенте
- Предлагаю добавить endpoint `GET /api/users/:userId/stats` для получения статистики пользователя

### 2. Поиск проектов

- Добавить текстовый поиск по названию проекта в API
- Firestore поддерживает поиск через `where('title', '>=', query)` и `where('title', '<=', query + '\uf8ff')`
- Или использовать Algolia/Elasticsearch для полнотекстового поиска (для будущего)

### 3. Страница детального просмотра проекта

- Предлагаю добавить страницу `/projects/:id` для детального просмотра проекта
- Показывать полную информацию, комментарии (когда добавим), лайки, рейтинги

### 4. Пагинация

- Текущая реализация использует cursor-based пагинацию, что хорошо для производительности
- Можно добавить бесконечную прокрутку (infinite scroll) для лучшего UX

### 5. Теги

- Предлагаю добавить страницу `/tags` со списком популярных тегов
- Или компонент облака тегов на главной странице

## Структура файлов

```
pphub/
├── app/
│   ├── components/          # Vue компоненты
│   │   ├── BottomNavigation.vue
│   │   ├── ProjectCard.vue
│   │   ├── ProjectList.vue
│   │   ├── UserProfile.vue
│   │   └── ...
│   ├── pages/              # Страницы приложения
│   │   ├── index.vue       # Главная (топ проектов)
│   │   ├── profile.vue     # Профиль текущего пользователя
│   │   └── users/          # Страницы пользователей (планируется)
│   │       ├── index.vue
│   │       └── [userId].vue
│   └── types/              # TypeScript типы
│       └── firestore.types.ts
├── composables/            # Vue композаблы
│   ├── useAuth.ts
│   ├── useProjects.ts
│   ├── useTelegram.ts
│   └── useUserProfile.ts
├── server/
│   ├── api/               # API endpoints
│   │   ├── auth/
│   │   ├── projects/
│   │   ├── users/
│   │   ├── likes/
│   │   ├── ratings/
│   │   └── views/
│   ├── middleware/        # Middleware для сервера
│   └── utils/             # Утилиты сервера
│       ├── firebase.ts
│       ├── firestore.ts
│       ├── jwt.ts
│       └── telegram.ts
├── stores/                 # Pinia stores
│   └── auth.ts
├── plugins/               # Nuxt plugins
│   ├── auth.client.ts
│   └── auth-store.client.ts
└── docs/                  # Документация
    ├── ARCHITECTURE.md    # Этот файл
    └── DEPLOY.md
```

## Потоки данных

### Создание проекта

1. Пользователь заполняет форму на странице `/profile`
2. Компонент `ProjectForm` отправляет POST запрос на `/api/projects`
3. Сервер создает документ в коллекции `projects`
4. Обновляется список проектов пользователя

### Просмотр топ проектов

1. Пользователь открывает главную страницу `/`
2. Компонент `ProjectList` загружает проекты через `useProjects().fetchProjects()`
3. API `/api/projects` возвращает проекты с сортировкой по лайкам
4. Проекты отображаются через компонент `ProjectCard`

### Просмотр проектов пользователя

1. Пользователь переходит на `/users/:userId`
2. Компонент `ProjectList` с пропсом `userId` загружает проекты через `useProjects().fetchUserProjects(userId)`
3. API `/api/projects/user/:userId` возвращает проекты пользователя
4. Проекты отображаются через компонент `ProjectCard`

## Безопасность

- Аутентификация через Telegram Web App и Firebase Auth
- JWT токены для серверных запросов
- Middleware для проверки аутентификации (`server/middleware/auth.ts`)
- Firestore Security Rules (настраиваются отдельно в Firebase Console)

## Производительность

- Cursor-based пагинация для эффективной работы с большими списками
- Ленивая загрузка проектов пользователей
- Кэширование на уровне Nuxt (SSR/SSG где возможно)
- Оптимизация запросов к Firestore через индексы

## Развертывание

Проект настроен для развертывания на Vercel. Подробности в `docs/DEPLOY.md`.

---

_Документ обновлен: 2025-01-15_
