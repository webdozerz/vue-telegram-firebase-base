# Инструкция по деплою проекта

## Деплой на Vercel (Рекомендуется)

### Шаг 1: Подготовка репозитория

1. Убедитесь, что ваш проект находится в Git репозитории (GitHub, GitLab или Bitbucket)
2. Закоммитьте все изменения и запушьте в репозиторий

### Шаг 2: Регистрация на Vercel

1. Перейдите на [vercel.com](https://vercel.com)
2. Зарегистрируйтесь через GitHub/GitLab/Bitbucket аккаунт

### Шаг 3: Импорт проекта

1. Нажмите "Add New Project"
2. Выберите ваш репозиторий
3. Vercel автоматически определит Nuxt.js проект

### Шаг 4: Настройка переменных окружения

В разделе "Environment Variables" добавьте следующие переменные:

#### Firebase (обязательно)

- `FIREBASE_PROJECT_ID` - ID вашего Firebase проекта (например: `crypton-frontend-flow`)
- `FIREBASE_CLIENT_EMAIL` - Email service account (например: `firebase-adminsdk-xxx@project-id.iam.gserviceaccount.com`)
- `FIREBASE_PRIVATE_KEY` - Приватный ключ из Firebase service account JSON (весь ключ включая `-----BEGIN PRIVATE KEY-----` и `-----END PRIVATE KEY-----`, с символами `\n` для переносов строк)

#### Firebase Client (для клиентской части)

- `FIREBASE_API_KEY` - API ключ Firebase
- `FIREBASE_AUTH_DOMAIN` - Домен аутентификации Firebase
- `FIREBASE_STORAGE_BUCKET` - Storage bucket Firebase
- `FIREBASE_MESSAGING_SENDER_ID` - Sender ID для сообщений
- `FIREBASE_APP_ID` - App ID Firebase

#### Другие переменные

- `JWT_SECRET` - Секретный ключ для JWT токенов (любая случайная строка)
- `TELEGRAM_BOT_TOKEN` - Токен Telegram бота (если используется)

**Важно:**

- Файл `*-firebase-adminsdk-*.json` не должен попадать в репозиторий (уже добавлен в `.gitignore`)
- В продакшене используйте только переменные окружения
- Для `FIREBASE_PRIVATE_KEY`: скопируйте значение из поля `private_key` JSON файла, сохранив все переносы строк (`\n`)

### Шаг 5: Деплой

1. Нажмите "Deploy"
2. Дождитесь завершения сборки
3. Ваш проект будет доступен по адресу `https://your-project.vercel.app`

### Обновление проекта

При каждом пуше в основную ветку (main/master) Vercel автоматически пересоберёт и задеплоит проект.

---

## Альтернативные варианты хостинга

### Netlify

1. Измените `preset` в `nuxt.config.ts` на `'netlify'`
2. Зарегистрируйтесь на [netlify.com](https://netlify.com)
3. Подключите репозиторий через Netlify UI
4. Добавьте переменные окружения в настройках проекта
5. Build command: `pnpm build`
6. Publish directory: `.output/public`

### Cloudflare Pages

1. Измените `preset` в `nuxt.config.ts` на `'cloudflare-pages'`
2. Зарегистрируйтесь на [pages.cloudflare.com](https://pages.cloudflare.com)
3. Подключите репозиторий
4. Build command: `pnpm build`
5. Build output directory: `.output/public`
6. Добавьте переменные окружения в настройках

### Railway

1. Измените `preset` в `nuxt.config.ts` на `'node-server'`
2. Зарегистрируйтесь на [railway.app](https://railway.app)
3. Создайте новый проект из GitHub репозитория
4. Railway автоматически определит Node.js проект
5. Добавьте переменные окружения
6. Порт будет автоматически определен

---

## Важные замечания

- Всегда храните секретные ключи в переменных окружения, никогда не коммитьте их в репозиторий
- Используйте `.env.example` файл для документирования необходимых переменных
- Проверьте, что все зависимости указаны в `package.json`
- Убедитесь, что `packageManager` указан в `package.json` (у вас указан `pnpm`)
