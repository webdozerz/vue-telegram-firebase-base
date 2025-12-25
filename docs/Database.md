# Документация базы данных

## Обзор

Данная документация описывает структуру базы данных проекта, изначально реализованной в Supabase (PostgreSQL), и маппинг для реализации через Firebase Firestore.

## Схема базы данных

### ER-диаграмма

```
users (1) ──< (N) projects
users (1) ──< (N) ratings
users (1) ──< (N) likes
users (1) ──< (N) comments
users (1) ──< (N) views
users (1) ──< (N) user_sessions

projects (1) ──< (N) ratings
projects (1) ──< (N) likes
projects (1) ──< (N) comments
projects (1) ──< (N) views

comments (1) ──< (N) comments (parent_id)
```

## Таблицы

### 1. users - Пользователи

Основная таблица пользователей системы.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `bigint` | PRIMARY KEY, IDENTITY | Уникальный идентификатор пользователя |
| `created_at` | `timestamptz` | NOT NULL, DEFAULT `now()` | Дата создания записи |
| `telegram_id` | `text` | NOT NULL, UNIQUE | Telegram ID пользователя |
| `username` | `text` | NULLABLE | Имя пользователя (username) |
| `display_name` | `text` | NULLABLE | Отображаемое имя |
| `avatar_url` | `text` | NULLABLE | URL аватара пользователя |
| `bio` | `text` | NULLABLE | Биография пользователя |
| `tech_stack` | `json` | NULLABLE | Технологический стек пользователя (JSON массив) |

#### Индексы

- `users_pkey` (PRIMARY KEY) - на `id`
- `users_telegram_id_key` (UNIQUE) - на `telegram_id`
- `idx_users_telegram_id` - на `telegram_id`
- `idx_users_username` - на `username`
- `idx_users_created_at` - на `created_at DESC`

#### Связи

- **Исходящие**: `projects.owner_id`, `ratings.user_id`, `likes.user_id`, `comments.user_id`, `views.user_id`, `user_sessions.user_id`

#### RLS политики

- `Service role can select users` - service_role может читать всех пользователей
- `Service role can insert users` - service_role может создавать пользователей
- `Service role can update users` - service_role может обновлять пользователей

#### Маппинг на Firebase

```typescript
// Firestore Collection: users
interface IUser {
  id: string; // bigint → string
  createdAt: Timestamp; // timestamptz → Timestamp
  telegramId: string; // text → string (UNIQUE)
  username?: string; // text → string | null
  displayName?: string; // text → string | null
  avatarUrl?: string; // text → string | null
  bio?: string; // text → string | null
  techStack?: string[]; // json → array (или object если сложная структура)
}
```

---

### 2. projects - Проекты

Таблица проектов пользователей.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `bigint` | PRIMARY KEY, IDENTITY | Уникальный идентификатор проекта |
| `created_at` | `timestamptz` | NOT NULL, DEFAULT `now()` | Дата создания проекта |
| `title` | `text` | NULLABLE, DEFAULT `''` | Название проекта |
| `description` | `text` | NULLABLE | Описание проекта |
| `tags` | `jsonb` | NULLABLE | Теги проекта (JSON массив) |
| `demo_url` | `text` | NULLABLE | URL демо проекта |
| `repo_url` | `text` | NULLABLE | URL репозитория проекта |
| `score_avg` | `numeric` | NULLABLE | Средний рейтинг проекта |
| `score_count` | `numeric` | NULLABLE | Количество оценок |
| `owner_id` | `bigint` | NULLABLE, FK → `users.id` | ID владельца проекта |

#### Индексы

- `projects_pkey` (PRIMARY KEY) - на `id`
- `idx_projects_owner_id` - на `owner_id`
- `idx_projects_created_at` - на `created_at DESC`
- `idx_projects_score_avg` - на `score_avg DESC NULLS LAST`
- `idx_projects_score_count` - на `score_count DESC`
- `idx_projects_tags` (GIN) - на `tags` (для полнотекстового поиска)

#### Связи

- **Входящие**: `ratings.project_id`, `likes.project_id`, `comments.project_id`, `views.project_id`
- **Исходящие**: `owner_id` → `users.id`

#### RLS политики

- `Пользователи могут управлять свои` - пользователи могут управлять своими проектами (проверка через `telegram_id` из JWT токена)

#### Триггеры

- `update_projects_updated_at` - автоматически обновляет `updated_at` при изменении проекта (BEFORE UPDATE)

#### Маппинг на Firebase

```typescript
// Firestore Collection: projects
interface IProject {
  id: string; // bigint → string
  createdAt: Timestamp; // timestamptz → Timestamp
  title: string; // text → string
  description?: string; // text → string | null
  tags?: string[]; // jsonb → array
  demoUrl?: string; // text → string | null
  repoUrl?: string; // text → string | null
  scoreAvg?: number; // numeric → number
  scoreCount?: number; // numeric → number
  ownerId: string; // bigint → string (DocumentReference или string ID)
}
```

---

### 3. ratings - Рейтинги проектов

Таблица оценок проектов пользователями.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `bigint` | PRIMARY KEY, IDENTITY | Уникальный идентификатор оценки |
| `created_at` | `timestamptz` | NOT NULL, DEFAULT `now()` | Дата создания оценки |
| `project_id` | `bigint` | NULLABLE, FK → `projects.id` | ID проекта |
| `user_id` | `bigint` | NULLABLE, FK → `users.id` | ID пользователя |
| `score` | `integer` | NULLABLE | Оценка (число) |
| `comment` | `text` | NULLABLE | Комментарий к оценке |

#### Индексы

- `ratings_pkey` (PRIMARY KEY) - на `id`
- `idx_ratings_project_id` - на `project_id`
- `idx_ratings_user_id` - на `user_id`
- `idx_ratings_project_user` - составной индекс на `(project_id, user_id)`
- `idx_ratings_score` - на `score`
- `idx_ratings_created_at` - на `created_at DESC`

#### Связи

- **Входящие**: нет
- **Исходящие**: `project_id` → `projects.id`, `user_id` → `users.id`

#### Триггеры

- `update_project_scores_trigger` - автоматически пересчитывает `score_avg` и `score_count` в таблице `projects` при изменении оценок (AFTER INSERT/UPDATE/DELETE)

#### Маппинг на Firebase

```typescript
// Firestore Collection: ratings
// Или subcollection: projects/{projectId}/ratings
interface IRating {
  id: string; // bigint → string
  createdAt: Timestamp; // timestamptz → Timestamp
  projectId: string; // bigint → string (DocumentReference)
  userId: string; // bigint → string (DocumentReference)
  score: number; // integer → number
  comment?: string; // text → string | null
}
```

---

### 4. likes - Лайки проектов

Таблица лайков проектов пользователями.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Уникальный идентификатор лайка |
| `project_id` | `bigint` | NOT NULL, FK → `projects.id` | ID проекта |
| `user_id` | `bigint` | NOT NULL, FK → `users.id` | ID пользователя |
| `created_at` | `timestamptz` | NULLABLE, DEFAULT `now()` | Дата создания лайка |

#### Индексы

- `likes_pkey` (PRIMARY KEY) - на `id`
- `idx_likes_project_id` - на `project_id`
- `idx_likes_user_id` - на `user_id`
- `unique_like` (UNIQUE) - составной уникальный индекс на `(user_id, project_id)` - один пользователь может лайкнуть проект только один раз

#### Связи

- **Входящие**: нет
- **Исходящие**: `project_id` → `projects.id`, `user_id` → `users.id`

#### Маппинг на Firebase

```typescript
// Firestore Collection: likes
// Или subcollection: projects/{projectId}/likes
interface ILike {
  id: string; // uuid → string
  projectId: string; // bigint → string (DocumentReference)
  userId: string; // bigint → string (DocumentReference)
  createdAt: Timestamp; // timestamptz → Timestamp
}
```

**Важно**: Реализовать уникальность пары `(userId, projectId)` через Security Rules или Cloud Function.

---

### 5. comments - Комментарии

Таблица комментариев к проектам с поддержкой вложенных комментариев.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Уникальный идентификатор комментария |
| `project_id` | `bigint` | NOT NULL, FK → `projects.id` | ID проекта |
| `user_id` | `bigint` | NOT NULL, FK → `users.id` | ID пользователя |
| `content` | `text` | NOT NULL, CHECK `char_length(content) >= 2` | Текст комментария (минимум 2 символа) |
| `parent_id` | `uuid` | NULLABLE, FK → `comments.id` | ID родительского комментария (для вложенных) |
| `created_at` | `timestamptz` | NULLABLE, DEFAULT `now()` | Дата создания комментария |
| `updated_at` | `timestamptz` | NULLABLE, DEFAULT `now()` | Дата последнего обновления |

#### Индексы

- `comments_pkey` (PRIMARY KEY) - на `id`
- `idx_comments_project_id` - на `project_id`
- `idx_comments_user_id` - на `user_id`
- `idx_comments_parent_id` - на `parent_id`

#### Связи

- **Входящие**: `parent_id` → `comments.id` (самосвязь для вложенных комментариев)
- **Исходящие**: `project_id` → `projects.id`, `user_id` → `users.id`

#### Триггеры

- `update_comments_updated_at` - автоматически обновляет `updated_at` при изменении комментария (BEFORE UPDATE)

#### Маппинг на Firebase

```typescript
// Firestore Collection: comments
// Или subcollection: projects/{projectId}/comments
interface IComment {
  id: string; // uuid → string
  projectId: string; // bigint → string (DocumentReference)
  userId: string; // bigint → string (DocumentReference)
  content: string; // text → string (min 2 chars)
  parentId?: string; // uuid → string | null (DocumentReference для вложенных)
  createdAt: Timestamp; // timestamptz → Timestamp
  updatedAt: Timestamp; // timestamptz → Timestamp
}
```

---

### 6. views - Просмотры проектов

Таблица просмотров проектов для аналитики.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Уникальный идентификатор просмотра |
| `project_id` | `bigint` | NOT NULL, FK → `projects.id` | ID проекта |
| `user_id` | `bigint` | NULLABLE, FK → `users.id` | ID пользователя (null для анонимных) |
| `viewed_at` | `timestamptz` | NULLABLE, DEFAULT `now()` | Время просмотра |
| `ip_hash` | `text` | NULLABLE | Хеш IP адреса для отслеживания уникальных просмотров |

#### Индексы

- `views_pkey` (PRIMARY KEY) - на `id`
- `idx_views_project_id` - на `project_id`
- `idx_views_viewed_at` - на `viewed_at DESC`

#### Связи

- **Входящие**: нет
- **Исходящие**: `project_id` → `projects.id`, `user_id` → `users.id`

#### Маппинг на Firebase

```typescript
// Firestore Collection: views
// Или subcollection: projects/{projectId}/views
interface IView {
  id: string; // uuid → string
  projectId: string; // bigint → string (DocumentReference)
  userId?: string; // bigint → string | null (DocumentReference)
  viewedAt: Timestamp; // timestamptz → Timestamp
  ipHash?: string; // text → string | null
}
```

---

### 7. user_sessions - Сессии пользователей

Таблица сессий пользователей для аутентификации.

#### Поля

| Поле | Тип | Ограничения | Описание |
|------|-----|--------------|----------|
| `id` | `uuid` | PRIMARY KEY, DEFAULT `gen_random_uuid()` | Уникальный идентификатор сессии |
| `user_id` | `bigint` | NULLABLE, FK → `users.id` | ID пользователя |
| `session_token` | `text` | NULLABLE, UNIQUE | Токен сессии |
| `telegram_init_data_hash` | `text` | NULLABLE | Хеш данных инициализации Telegram |
| `expires_at` | `timestamptz` | NOT NULL | Время истечения сессии |
| `created_at` | `timestamptz` | NULLABLE, DEFAULT `now()` | Дата создания сессии |
| `last_active` | `timestamptz` | NULLABLE, DEFAULT `now()` | Время последней активности |

#### Индексы

- `user_sessions_pkey` (PRIMARY KEY) - на `id`
- `user_sessions_session_token_key` (UNIQUE) - на `session_token`
- `idx_sessions_user` - на `user_id`

#### Связи

- **Входящие**: нет
- **Исходящие**: `user_id` → `users.id`

#### Маппинг на Firebase

```typescript
// Firestore Collection: user_sessions
// Или subcollection: users/{userId}/sessions
interface IUserSession {
  id: string; // uuid → string
  userId: string; // bigint → string (DocumentReference)
  sessionToken: string; // text → string (UNIQUE)
  telegramInitDataHash?: string; // text → string | null
  expiresAt: Timestamp; // timestamptz → Timestamp
  createdAt: Timestamp; // timestamptz → Timestamp
  lastActive: Timestamp; // timestamptz → Timestamp
}
```

---

## Функции базы данных

### 1. update_updated_at_column()

Автоматически обновляет поле `updated_at` при изменении записи.

**Тип**: Триггерная функция  
**Язык**: PL/pgSQL  
**Триггеры**:
- `update_comments_updated_at` на таблице `comments` (BEFORE UPDATE)
- `update_projects_updated_at` на таблице `projects` (BEFORE UPDATE)

**Логика**:
```sql
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
```

**Маппинг на Firebase**: Cloud Function, которая автоматически обновляет `updatedAt` при изменении документа через `onUpdate` trigger.

---

### 2. update_project_scores()

Автоматически пересчитывает средний рейтинг и количество оценок проекта при изменении оценок.

**Тип**: Триггерная функция  
**Язык**: PL/pgSQL  
**Триггер**: `update_project_scores_trigger` на таблице `ratings` (AFTER INSERT/UPDATE/DELETE)

**Логика**:
- **INSERT**: Увеличивает `score_count` на 1, пересчитывает `score_avg`
- **UPDATE**: Пересчитывает `score_avg` с учетом изменений
- **DELETE**: Уменьшает `score_count` на 1, пересчитывает `score_avg` (если `score_count > 0`)

**Маппинг на Firebase**: Cloud Function с триггерами `onCreate`, `onUpdate`, `onDelete` на коллекции `ratings`, которая обновляет соответствующий документ в коллекции `projects`.

---

### 3. is_telegram_user_owner()

Проверяет, является ли пользователь с указанным `telegram_id` владельцем указанного пользователя.

**Тип**: Функция безопасности  
**Язык**: PL/pgSQL  
**Параметры**:
- `user_telegram_id` (text) - Telegram ID пользователя
- `target_user_id` (uuid) - ID целевого пользователя

**Возвращает**: `boolean`

**Логика**:
```sql
RETURN EXISTS (
    SELECT 1 FROM users 
    WHERE id = target_user_id 
    AND telegram_id = user_telegram_id
);
```

**Маппинг на Firebase**: Использовать в Security Rules для проверки владельца через `request.auth.token.telegram_id`.

---

## Представления (Views)

### 1. projects_with_authors

Объединяет проекты с данными авторов.

**Поля**: Все поля из `projects` + `author_username`, `author_display_name`, `author_avatar`, `author_tech_stack` из `users`

**Логика**: JOIN `projects` и `users` по `owner_id = users.id`

**Маппинг на Firebase**: 
- **Вариант 1**: Denormalization - хранить данные автора в документе проекта
- **Вариант 2**: Firestore query с получением данных автора отдельным запросом
- **Вариант 3**: Cloud Function для создания denormalized коллекции

---

### 2. recent_projects

Проекты, созданные за последние 7 дней, отсортированные по дате создания.

**Поля**: Все поля из `projects_with_authors` + `hours_ago` (количество часов с момента создания)

**Логика**: Фильтр `created_at >= now() - '7 days'`, сортировка по `created_at DESC`

**Маппинг на Firebase**: Firestore query с фильтром `where('createdAt', '>=', sevenDaysAgo)` и сортировкой `orderBy('createdAt', 'desc')`.

---

### 3. top_projects

Топ проектов по рейтингу (минимум 3 оценки), отсортированные по общему баллу.

**Поля**: Все поля из `projects_with_authors` + `score_total` (score_avg * score_count)

**Логика**: Фильтр `score_count >= 3`, сортировка по `score_total DESC`, затем по `score_count DESC`

**Маппинг на Firebase**: Firestore query с фильтром `where('scoreCount', '>=', 3)` и сортировкой по вычисляемому полю `scoreTotal` (хранить как отдельное поле или вычислять в Cloud Function).

---

## Индексы

### Составные индексы для Firestore

На основе анализа индексов PostgreSQL, следующие составные индексы должны быть созданы в Firestore:

1. **ratings**: `(projectId, userId)` - для проверки уникальности оценки пользователя на проект
2. **likes**: `(userId, projectId)` - для проверки уникальности лайка
3. **projects**: `(createdAt DESC)` - для сортировки по дате создания
4. **projects**: `(scoreAvg DESC, scoreCount DESC)` - для топ проектов
5. **ratings**: `(projectId, createdAt DESC)` - для сортировки оценок по проекту
6. **views**: `(projectId, viewedAt DESC)` - для аналитики просмотров

---

## RLS политики безопасности

### Маппинг на Firestore Security Rules

#### 1. Users коллекция

```javascript
// Service role может выполнять все операции
match /users/{userId} {
  allow read, write: if request.auth != null && 
    request.auth.token.role == 'service_role';
  
  // Пользователи могут читать свои данные
  allow read: if request.auth != null && 
    request.auth.uid == userId;
  
  // Пользователи могут обновлять свои данные
  allow update: if request.auth != null && 
    request.auth.uid == userId;
}
```

#### 2. Projects коллекция

```javascript
match /projects/{projectId} {
  // Все могут читать проекты
  allow read: if true;
  
  // Создание проекта - только авторизованные пользователи
  allow create: if request.auth != null;
  
  // Обновление/удаление - только владелец
  allow update, delete: if request.auth != null && 
    resource.data.ownerId == request.auth.uid;
}
```

#### 3. Ratings коллекция

```javascript
match /ratings/{ratingId} {
  // Все могут читать оценки
  allow read: if true;
  
  // Создание оценки - только авторизованные пользователи
  allow create: if request.auth != null && 
    request.resource.data.userId == request.auth.uid;
  
  // Обновление/удаление - только автор оценки
  allow update, delete: if request.auth != null && 
    resource.data.userId == request.auth.uid;
}
```

#### 4. Likes коллекция

```javascript
match /likes/{likeId} {
  // Все могут читать лайки
  allow read: if true;
  
  // Создание лайка - только авторизованные пользователи
  allow create: if request.auth != null && 
    request.resource.data.userId == request.auth.uid &&
    // Проверка уникальности через запрос
    !exists(/databases/$(database)/documents/likes/$(request.resource.data.userId + '_' + request.resource.data.projectId));
  
  // Удаление - только автор лайка
  allow delete: if request.auth != null && 
    resource.data.userId == request.auth.uid;
}
```

#### 5. Comments коллекция

```javascript
match /comments/{commentId} {
  // Все могут читать комментарии
  allow read: if true;
  
  // Создание комментария - только авторизованные пользователи
  allow create: if request.auth != null && 
    request.resource.data.userId == request.auth.uid &&
    request.resource.data.content.size() >= 2;
  
  // Обновление/удаление - только автор комментария
  allow update, delete: if request.auth != null && 
    resource.data.userId == request.auth.uid;
}
```

#### 6. Views коллекция

```javascript
match /views/{viewId} {
  // Создание просмотра - все (включая анонимных)
  allow create: if true;
  
  // Чтение - только для аналитики (ограничить доступ)
  allow read: if request.auth != null;
}
```

#### 7. User Sessions коллекция

```javascript
match /user_sessions/{sessionId} {
  // Чтение/создание/обновление - только владелец сессии
  allow read, write: if request.auth != null && 
    resource.data.userId == request.auth.uid;
}
```

---

## Маппинг типов данных

| Supabase (PostgreSQL) | Firebase Firestore | Примечания |
|----------------------|-------------------|------------|
| `bigint` | `string` или `number` | Для больших чисел использовать `string` |
| `uuid` | `string` | UUID хранится как строка |
| `text` | `string` | Текстовые поля |
| `integer` | `number` | Целые числа |
| `numeric` | `number` | Числа с плавающей точкой |
| `json` / `jsonb` | `map` или вложенные объекты | JSON структуры |
| `timestamptz` | `Timestamp` | Временные метки |
| `boolean` | `boolean` | Булевы значения |
| `PRIMARY KEY` | Document ID | ID документа Firestore |
| `FOREIGN KEY` | `DocumentReference` или `string` | Ссылки на другие документы |
| `UNIQUE` | Security Rules + Cloud Function | Проверка уникальности |
| `CHECK` | Security Rules | Валидация данных |
| `DEFAULT` | Cloud Function или клиент | Значения по умолчанию |
| `IDENTITY` | Firestore auto-ID | Автоинкремент (использовать auto-ID) |

---

## Рекомендации по миграции

### 1. Структура коллекций

**Вариант A: Плоская структура**
```
users/
projects/
ratings/
likes/
comments/
views/
user_sessions/
```

**Вариант B: Иерархическая структура (рекомендуется)**
```
users/{userId}/
  sessions/{sessionId}/
projects/{projectId}/
  ratings/{ratingId}/
  likes/{likeId}/
  comments/{commentId}/
  views/{viewId}/
```

### 2. Denormalization

Для оптимизации запросов рекомендуется denormalize данные:
- Хранить `authorUsername`, `authorDisplayName`, `authorAvatar` в документах проектов
- Хранить `scoreTotal` в документах проектов для сортировки
- Хранить счетчики (`likesCount`, `commentsCount`, `viewsCount`) в документах проектов

### 3. Cloud Functions

Необходимые Cloud Functions:
1. **updateUpdatedAt** - обновление `updatedAt` при изменении документов
2. **updateProjectScores** - пересчет рейтингов проектов
3. **updateProjectCounters** - обновление счетчиков (лайки, комментарии, просмотры)
4. **validateUniqueLike** - проверка уникальности лайков
5. **cleanupExpiredSessions** - очистка истекших сессий (scheduled function)

### 4. Индексы Firestore

Создать составные индексы для:
- Сортировки проектов по дате создания
- Сортировки проектов по рейтингу
- Фильтрации проектов по тегам
- Запросов оценок по проекту и пользователю
- Запросов комментариев по проекту и дате

---

## Деплой Security Rules

Security Rules нужно деплоить отдельно через Firebase CLI или вручную через консоль Firebase. VueFire не управляет правилами автоматически.

### Способ 1: Через Firebase CLI (рекомендуется)

#### Предварительные требования

1. Установите Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Войдите в Firebase:
```bash
firebase login
```

3. Инициализируйте проект (если еще не сделано):
```bash
firebase init firestore
```

#### Деплой правил

```bash
# Деплой только правил
pnpm firebase:deploy:rules

# Или через Firebase CLI напрямую
firebase deploy --only firestore:rules

# Деплой правил и индексов вместе
pnpm firebase:deploy:firestore

# Или через Firebase CLI напрямую
firebase deploy --only firestore
```

#### Проверка правил перед деплоем

Firebase CLI автоматически проверяет синтаксис правил перед деплоем. Если есть ошибки, деплой будет отменен.

### Способ 2: Через консоль Firebase (альтернативный)

1. Откройте [Firebase Console](https://console.firebase.google.com/)
2. Выберите ваш проект
3. Перейдите в **Firestore Database** → **Rules**
4. Скопируйте содержимое файла `firestore.rules`
5. Вставьте в редактор правил в консоли
6. Нажмите **Publish**

### Структура файлов

- `firestore.rules` - Security Rules для Firestore
- `firestore.indexes.json` - индексы для Firestore
- `firebase.json` - конфигурация Firebase CLI

### Автоматизация деплоя

Правила можно деплоить автоматически через CI/CD:

```yaml
# Пример для GitHub Actions
- name: Deploy Firestore Rules
  run: |
    npm install -g firebase-tools
    firebase deploy --only firestore:rules --token ${{ secrets.FIREBASE_TOKEN }}
```

## Примечания

1. **Telegram ID**: Использовать как основной идентификатор пользователя в Firebase Auth custom claims
2. **Большие числа**: `bigint` из PostgreSQL может не поместиться в JavaScript `number`, использовать `string`
3. **JSON поля**: `tech_stack` и `tags` хранить как массивы строк в Firestore
4. **Временные метки**: Использовать Firestore `Timestamp` для всех временных полей
5. **Уникальность**: Реализовать через Security Rules и Cloud Functions, так как Firestore не поддерживает UNIQUE constraints
6. **Транзакции**: Использовать Firestore transactions для атомарных операций (например, создание лайка + обновление счетчика)
7. **Деплой правил**: Правила нужно деплоить отдельно через Firebase CLI или консоль, VueFire не управляет правилами автоматически

