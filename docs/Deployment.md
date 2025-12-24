# Deployment

Руководство по деплою приложения в production.

## Обзор

Проект использует Docker для деплоя с поддержкой runtime конфигурации через переменные окружения.

## Сборка для production

### Локальная сборка

```sh
# Сборка с проверкой типов
pnpm build

# Только сборка без проверки типов
pnpm build-only

# Предпросмотр production сборки
pnpm preview
```

### Результат сборки

Собранные файлы находятся в директории `dist/`:
- HTML файлы
- JavaScript бандлы
- CSS файлы
- Статические ресурсы

## Docker

### Сборка образа

```sh
docker build -t starter-kit:latest .
```

### Запуск контейнера

#### С переменными напрямую

```sh
docker run -d \
  -p 8080:80 \
  -e VITE_API_BASE_URL=https://api.example.com/api \
  -e VITE_API_TIMEOUT=30000 \
  -e VITE_ENABLE_CREDENTIALS=true \
  -e VITE_APP_TITLE="Starter Kit" \
  -e VITE_APP_VERSION="1.0.0" \
  --name starter-kit \
  starter-kit:latest
```

#### С .env файлом

```sh
docker run -d \
  -p 8080:80 \
  --env-file .env \
  --name starter-kit \
  starter-kit:latest
```

#### С docker-compose

```sh
docker-compose up -d
```

Или с указанием файла окружения:

```sh
docker-compose --env-file .env.production up -d
```

### Docker Compose конфигурация

```yml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - '8080:80'
    env_file:
      - .env
    # Или можно указать конкретные переменные:
    # environment:
    #   VITE_API_BASE_URL: ${VITE_API_BASE_URL}
    #   VITE_API_TIMEOUT: ${VITE_API_TIMEOUT}
    restart: unless-stopped
```

## Переменные окружения

### Обязательные переменные

```env
VITE_API_BASE_URL=https://api.example.com/api
```

### Опциональные переменные

```env
VITE_API_TIMEOUT=30000
VITE_ENABLE_CREDENTIALS=true
VITE_APP_TITLE=Starter Kit
VITE_APP_VERSION=1.0.0
```

### Runtime конфигурация

В production режиме переменные окружения загружаются из `config.js`, который генерируется из шаблона `public/config.js.template` при запуске контейнера.

Шаблон использует `envsubst` для подстановки переменных окружения:

```javascript
// public/config.js.template
window.__APP_CONFIG = {
  VITE_API_BASE_URL: '${VITE_API_BASE_URL}',
  VITE_API_TIMEOUT: '${VITE_API_TIMEOUT}',
  VITE_ENABLE_CREDENTIALS: '${VITE_ENABLE_CREDENTIALS}',
  VITE_APP_TITLE: '${VITE_APP_TITLE}',
  VITE_APP_VERSION: '${VITE_APP_VERSION}',
}
```

## Разные окружения

### Production

```sh
docker run -d \
  -p 8080:80 \
  --env-file .env.production \
  --name starter-kit-production \
  starter-kit:latest
```

### Staging

```sh
docker run -d \
  -p 8081:80 \
  --env-file .env.staging \
  --name starter-kit-staging \
  starter-kit:latest
```

### Development

Для development используйте `pnpm dev` вместо Docker.

## Nginx конфигурация

Проект использует Nginx для раздачи статических файлов. Конфигурация находится в `nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /config.js {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
    }
}
```

## CI/CD

### GitHub Actions пример

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '22.16.0'
      
      - name: Setup pnpm
        uses: pnpm/action-setup@v2
        with:
          version: 8
      
      - name: Install dependencies
        run: pnpm install --frozen-lockfile
      
      - name: Build
        run: pnpm build
      
      - name: Build Docker image
        run: docker build -t starter-kit:${{ github.sha }} .
      
      - name: Push to registry
        run: |
          docker tag starter-kit:${{ github.sha }} registry.example.com/starter-kit:latest
          docker push registry.example.com/starter-kit:latest
```

## Мониторинг

### Health check

Добавьте health check в Docker:

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1
```

### Логи

Просмотр логов контейнера:

```sh
docker logs starter-kit
docker logs -f starter-kit  # Следить за логами
```

## Best Practices

1. **Переменные окружения** - не храните секреты в коде
2. **Версионирование** - используйте теги для Docker образов
3. **Health checks** - настройте health checks для контейнеров
4. **Мониторинг** - настройте мониторинг приложения
5. **Backup** - регулярно делайте backup данных
6. **SSL/TLS** - используйте HTTPS в production
7. **CDN** - используйте CDN для статических ресурсов

## Troubleshooting

### Контейнер не запускается

```sh
# Проверка логов
docker logs starter-kit

# Проверка статуса
docker ps -a

# Перезапуск контейнера
docker restart starter-kit
```

### Переменные окружения не применяются

Убедитесь, что:
1. Переменные указаны в `.env` файле
2. Файл `.env` правильно подключен
3. Контейнер перезапущен после изменения переменных

### Проблемы с конфигурацией

Проверьте, что `config.js` правильно генерируется:

```sh
docker exec starter-kit cat /usr/share/nginx/html/config.js
```

## Связанные разделы

- [Getting Started](./Getting-Started.md) - Начало работы
- [Development](./Development.md) - Разработка
- [Architecture](./Architecture.md) - Структура проекта

