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

- `SUPABASE_URL` - URL вашего Supabase проекта
- `SUPABASE_ANON_KEY` - Anon ключ Supabase
- `SUPABASE_KEY` - Service Role ключ Supabase (для серверных операций)
- `JWT_SECRET` - Секретный ключ для JWT токенов
- `TELEGRAM_BOT_TOKEN` - Токен Telegram бота (если используется)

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
