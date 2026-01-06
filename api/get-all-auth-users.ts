/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// Инициализация Firebase Admin SDK (та же логика, что и в telegram-auth.ts)
let firebaseAdminInitialized = false

/**
 * Безопасно парсит JSON из переменной окружения
 */
function parseCredentialsJson(jsonString: string): any {
  try {
    return JSON.parse(jsonString)
  }
  catch {
    let cleaned = jsonString.trim()
    if ((cleaned.startsWith('\'') && cleaned.endsWith('\''))
      || (cleaned.startsWith('"') && cleaned.endsWith('"'))) {
      cleaned = cleaned.slice(1, -1)
    }
    return JSON.parse(cleaned)
  }
}

// Инициализация Firebase Admin SDK на уровне модуля
if (getApps().length === 0) {
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || process.env.VITE_GOOGLE_APPLICATION_CREDENTIALS

  if (!credentialsJson) {
    console.error('[GetAllAuthUsers] ❌ GOOGLE_APPLICATION_CREDENTIALS не установлена')
    firebaseAdminInitialized = false
  }
  else {
    try {
      const credentials = parseCredentialsJson(credentialsJson)
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n')
      }
      initializeApp({
        credential: cert(credentials),
      })
      firebaseAdminInitialized = true
      console.log('[GetAllAuthUsers] ✅ Firebase Admin SDK инициализирован')
    }
    catch (error) {
      console.error('[GetAllAuthUsers] ❌ Ошибка при инициализации Firebase Admin SDK:', error)
      firebaseAdminInitialized = false
    }
  }
}
else {
  firebaseAdminInitialized = true
}

interface AuthUser {
  uid: string
  email?: string | null
  displayName?: string | null
  photoURL?: string | null
  creationTime?: string
  lastSignInTime?: string | null
  disabled?: boolean
}

interface ApiUser {
  id: string
  created_at: string
  telegram_id: string
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
  bio?: string | null
  tech_stack?: string[] | null
  projects_count?: number
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Обработка CORS preflight запросов
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    res.setHeader('Access-Control-Max-Age', '86400')
    return res.status(200).end()
  }

  // Только GET запросы
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Устанавливаем CORS заголовки для ответа
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  console.log('[GetAllAuthUsers] 🔄 Начало получения всех пользователей из Firebase Auth')

  // Проверяем, что Firebase Admin SDK инициализирован
  if (!firebaseAdminInitialized || getApps().length === 0) {
    console.error('[GetAllAuthUsers] ❌ Firebase Admin SDK не инициализирован')
    return res.status(500).json({ error: 'Firebase Admin SDK not initialized' })
  }

  // Проверяем, что getAuth доступен
  if (typeof getAuth !== 'function') {
    console.error('[GetAllAuthUsers] ❌ getAuth is not available')
    return res.status(500).json({ error: 'Firebase Admin Auth not available' })
  }

  try {
    const auth = getAuth()
    const users: AuthUser[] = []
    let nextPageToken: string | undefined

    // Получаем всех пользователей постранично
    do {
      const listUsersResult = await auth.listUsers(1000, nextPageToken)

      listUsersResult.users.forEach((userRecord) => {
        users.push({
          uid: userRecord.uid,
          email: userRecord.email || null,
          displayName: userRecord.displayName || null,
          photoURL: userRecord.photoURL || null,
          creationTime: userRecord.metadata.creationTime,
          lastSignInTime: (userRecord.metadata.lastSignInTime ?? null) as string | null,
          disabled: userRecord.disabled || false,
        })
      })

      nextPageToken = listUsersResult.pageToken
    } while (nextPageToken)

    console.log('[GetAllAuthUsers] ✅ Получено пользователей из Firebase Auth:', users.length)

    // Маппим данные из Firebase Auth в формат IUser
    // UID из Firebase Auth используется как telegram_id (так как в проекте используется Telegram auth)
    const mappedUsers: ApiUser[] = users.map((authUser) => {
      // Создаем дату из creationTime
      const createdAt = authUser.creationTime
        ? new Date(authUser.creationTime).toISOString()
        : new Date().toISOString()

      return {
        id: authUser.uid,
        created_at: createdAt,
        telegram_id: authUser.uid, // UID используется как telegram_id
        username: authUser.email?.split('@')[0] || null, // Извлекаем username из email, если есть
        display_name: authUser.displayName || null,
        avatar_url: authUser.photoURL || null,
        bio: null,
        tech_stack: null,
        projects_count: 0, // По умолчанию 0, так как это данные из Auth, а не из Firestore
      }
    })

    // Сортируем по дате создания (новые сначала)
    mappedUsers.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime()
      const dateB = new Date(b.created_at).getTime()
      return dateB - dateA
    })

    console.log('[GetAllAuthUsers] ✅ Пользователи успешно обработаны и отсортированы:', {
      totalUsers: mappedUsers.length,
    })

    return res.status(200).json(mappedUsers)
  }
  catch (error: any) {
    console.error('[GetAllAuthUsers] ❌ Ошибка при получении пользователей:', {
      error,
      errorMessage: error?.message,
      errorCode: error?.code,
      errorStack: error?.stack,
    })

    return res.status(500).json({
      error: 'Failed to get users from Firebase Auth',
      message: error?.message || 'Unknown error',
    })
  }
}
