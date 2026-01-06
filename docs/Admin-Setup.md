# Настройка админ-панели

## Проверка прав администратора

Админ-панель использует проверку прав администратора на основе UID пользователя из Firebase Auth.

## Настройка

1. Получите свой Firebase Auth UID (можно найти в консоли Firebase или через `auth.currentUser?.uid` в браузере)

2. Установите переменную окружения `VITE_ADMIN_UIDS` со списком UID администраторов через запятую:

```env
VITE_ADMIN_UIDS=your-uid-1,your-uid-2,your-uid-3
```

3. Для локальной разработки создайте файл `.env.local`:

```env
VITE_ADMIN_UIDS=your-firebase-auth-uid
```

4. Для production добавьте переменную окружения в Vercel (или другой хостинг):
   - Settings → Environment Variables
   - Добавьте `VITE_ADMIN_UIDS` со значением вашего UID

## Использование

После настройки вы сможете:
- Доступ к `/admin/projects` - управление проектами
- Доступ к `/admin/projects/create` - создание системных проектов
- Назначение владельца системным проектам

## Безопасность

- Проверка прав выполняется на клиенте (для UX) и на сервере через Firestore Security Rules
- Security Rules проверяют `request.auth.token.role == 'service_role'` для операций с системными проектами
- Для полной безопасности рекомендуется также установить custom claims в Firebase Auth токене через Cloud Function

## Альтернативный способ: Custom Claims

Для более безопасного подхода можно использовать Firebase Custom Claims:

1. В Cloud Function `telegram-auth.ts` добавьте установку custom claim для админа:

```typescript
const adminUids = process.env.ADMIN_UIDS?.split(',') || []
const isAdmin = adminUids.includes(String(user.id))

const customToken = await getAuth().createCustomToken(String(user.id), {
  telegram_id: user.id,
  role: isAdmin ? 'service_role' : 'user',
  // ... другие поля
})
```

2. Тогда Security Rules будут проверять `request.auth.token.role == 'service_role'` автоматически

