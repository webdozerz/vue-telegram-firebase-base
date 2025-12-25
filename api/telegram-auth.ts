/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import * as admin from 'firebase-admin'
import { getApps } from 'firebase-admin/app'
import * as crypto from 'node:crypto'

// Инициализация Firebase Admin (только один раз)
let firebaseAdminInitialized = false

/**
 * Безопасно парсит JSON из переменной окружения, обрабатывая случаи,
 * когда значение обернуто в дополнительные кавычки (например, в Vercel)
 */
function parseCredentialsJson(jsonString: string): any {
  try {
    // Пробуем распарсить напрямую
    return JSON.parse(jsonString)
  }
  catch {
    // Если не удалось, пытаемся удалить лишние кавычки
    let cleaned = jsonString.trim()

    // Удаляем одинарные или двойные кавычки в начале и конце
    if ((cleaned.startsWith('\'') && cleaned.endsWith('\''))
      || (cleaned.startsWith('"') && cleaned.endsWith('"'))) {
      cleaned = cleaned.slice(1, -1)
    }

    // Пробуем распарсить очищенную строку
    return JSON.parse(cleaned)
  }
}

if (getApps().length === 0) {
  // Пробуем получить credentials из переменной окружения GOOGLE_APPLICATION_CREDENTIALS
  // (поддерживаем оба варианта: с префиксом VITE_ и без)
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || process.env.VITE_GOOGLE_APPLICATION_CREDENTIALS

  if (!credentialsJson) {
    console.error('[TelegramAuth] ❌ GOOGLE_APPLICATION_CREDENTIALS не установлена')
    firebaseAdminInitialized = false
  }
  else {
    try {
      // Логируем первые символы для отладки
      console.log('[TelegramAuth] 🔍 Парсинг credentials:', {
        length: credentialsJson.length,
        preview: `${credentialsJson.substring(0, 100)}...`,
        firstChar: credentialsJson[0],
        lastChar: credentialsJson[credentialsJson.length - 1],
      })

      // Парсим JSON из переменной окружения с обработкой лишних кавычек
      const credentials = parseCredentialsJson(credentialsJson)

      // Обрабатываем private_key (заменяем \\n на \n)
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n')
      }

      // Проверяем, что admin.credential существует
      if (!admin.credential || typeof admin.credential.cert !== 'function') {
        throw new Error('admin.credential.cert is not available')
      }

      console.log('[TelegramAuth] ✅ Инициализация Firebase Admin SDK')
      admin.initializeApp({
        credential: admin.credential.cert(credentials),
      })
      firebaseAdminInitialized = true
      console.log('[TelegramAuth] ✅ Firebase Admin SDK инициализирован:', {
        projectId: credentials.project_id,
        clientEmail: credentials.client_email,
      })
    }
    catch (error) {
      console.error('[TelegramAuth] ❌ Ошибка при инициализации Firebase Admin SDK:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        hasCredentialsJson: !!credentialsJson,
        credentialsJsonLength: credentialsJson?.length,
      })
      firebaseAdminInitialized = false
    }
  }
}
else {
  firebaseAdminInitialized = true
}

interface TelegramUser {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  is_premium?: boolean
  allows_write_to_pm?: boolean
  photo_url?: string
}

/**
 * Проверяет подпись Telegram initData
 */
function verifyTelegramInitData(initData: string, botToken: string): boolean {
  try {
    console.log('[TelegramAuth] 🔍 Проверка подписи initData...')
    const urlParams = new URLSearchParams(initData)
    const hash = urlParams.get('hash')

    if (!hash) {
      console.warn('[TelegramAuth] ⚠️ Hash не найден в initData')
      return false
    }

    // Удаляем hash из параметров для проверки
    urlParams.delete('hash')

    // Сортируем параметры по ключу
    const entries = [...urlParams.entries()]
    const dataCheckString = entries
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

    console.log('[TelegramAuth] 📋 Data check string создан:', {
      length: dataCheckString.length,
      paramsCount: entries.length,
    })

    // Вычисляем секретный ключ
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest()

    // Вычисляем hash
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex')

    const isValid = calculatedHash === hash
    console.log('[TelegramAuth]', isValid ? '✅' : '❌', 'Подпись', isValid ? 'валидна' : 'невалидна:', {
      calculatedHash: `${calculatedHash.substring(0, 16)}...`,
      receivedHash: `${hash.substring(0, 16)}...`,
      match: isValid,
    })

    return isValid
  }
  catch (error) {
    console.error('[TelegramAuth] ❌ Ошибка при проверке подписи initData:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    return false
  }
}

/**
 * Парсит initData и извлекает данные пользователя
 */
function parseInitData(initData: string): { user: TelegramUser | null, authDate: number | null } {
  try {
    console.log('[TelegramAuth] 📋 Парсинг initData...')
    const urlParams = new URLSearchParams(initData)
    const userParam = urlParams.get('user')
    const authDateParam = urlParams.get('auth_date')

    let user: TelegramUser | null = null
    if (userParam) {
      user = JSON.parse(decodeURIComponent(userParam)) as TelegramUser
      console.log('[TelegramAuth] ✅ Данные пользователя извлечены:', {
        id: user.id,
        firstName: user.first_name,
        username: user.username,
        isPremium: user.is_premium,
      })
    }
    else {
      console.warn('[TelegramAuth] ⚠️ Параметр user не найден в initData')
    }

    const authDate = authDateParam ? Number.parseInt(authDateParam, 10) : null
    if (authDate) {
      const now = Math.floor(Date.now() / 1000)
      const age = now - authDate
      console.log('[TelegramAuth] 📅 Auth date:', {
        authDate,
        now,
        ageSeconds: age,
        ageHours: Math.floor(age / 3600),
        isValid: age < 24 * 60 * 60,
      })
    }
    else {
      console.warn('[TelegramAuth] ⚠️ Параметр auth_date не найден в initData')
    }

    return { user, authDate }
  }
  catch (error) {
    console.error('[TelegramAuth] ❌ Ошибка при парсинге initData:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    return { user: null, authDate: null }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('[TelegramAuth] 🚀 Запрос на авторизацию через Telegram:', {
    method: req.method,
    url: req.url,
    headers: {
      'content-type': req.headers['content-type'],
      'user-agent': req.headers['user-agent'],
    },
  })

  // Только POST запросы
  if (req.method !== 'POST') {
    console.warn('[TelegramAuth] ⚠️ Неподдерживаемый метод:', req.method)
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { initData } = req.body

  if (!initData || typeof initData !== 'string') {
    console.error('[TelegramAuth] ❌ initData отсутствует или имеет неверный тип:', {
      hasInitData: !!initData,
      type: typeof initData,
      body: req.body,
    })
    return res.status(400).json({ error: 'initData is required and must be a string' })
  }

  console.log('[TelegramAuth] 📥 Получен initData:', {
    length: initData.length,
    preview: `${initData.substring(0, 100)}...`,
  })

  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) {
    console.error('[TelegramAuth] ❌ TELEGRAM_BOT_TOKEN не установлен')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  console.log('[TelegramAuth] ✅ Bot token найден:', {
    tokenLength: botToken.length,
    tokenPreview: `${botToken.substring(0, 10)}...`,
  })

  // Проверяем подпись
  if (!verifyTelegramInitData(initData, botToken)) {
    console.error('[TelegramAuth] ❌ Подпись initData невалидна')
    return res.status(401).json({ error: 'Invalid Telegram initData signature' })
  }

  // Парсим данные
  const { user, authDate } = parseInitData(initData)

  if (!user || !user.id) {
    console.error('[TelegramAuth] ❌ Данные пользователя не найдены в initData')
    return res.status(400).json({ error: 'User data not found in initData' })
  }

  // Проверяем срок действия (24 часа)
  if (authDate) {
    const now = Math.floor(Date.now() / 1000)
    const maxAge = 24 * 60 * 60 // 24 часа
    if (now - authDate > maxAge) {
      console.warn('[TelegramAuth] ⚠️ initData истек:', {
        authDate,
        now,
        age: now - authDate,
        maxAge,
      })
      return res.status(401).json({ error: 'initData expired' })
    }
  }

  // Проверяем, что Firebase Admin SDK инициализирован
  if (!firebaseAdminInitialized || getApps().length === 0) {
    console.error('[TelegramAuth] ❌ Firebase Admin SDK не инициализирован')
    return res.status(500).json({ error: 'Firebase Admin SDK not initialized' })
  }

  // Проверяем, что admin.auth доступен
  if (!admin.auth || typeof admin.auth !== 'function') {
    console.error('[TelegramAuth] ❌ admin.auth is not available')
    return res.status(500).json({ error: 'Firebase Admin Auth not available' })
  }

  try {
    console.log('[TelegramAuth] 🔐 Создание Firebase Custom Token для пользователя:', {
      telegramId: user.id,
      uid: String(user.id),
      firstName: user.first_name,
      username: user.username,
    })

    // Создаем кастомный токен с uid = Telegram user ID (как строка)
    const customToken = await admin.auth().createCustomToken(String(user.id), {
      telegram_id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      language_code: user.language_code,
      is_premium: user.is_premium,
    })

    console.log('[TelegramAuth] ✅ Firebase Custom Token создан успешно:', {
      tokenLength: customToken.length,
      tokenPreview: `${customToken.substring(0, 20)}...`,
    })

    return res.status(200).json({ token: customToken })
  }
  catch (error) {
    console.error('[TelegramAuth] ❌ Ошибка при создании custom token:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      errorStack: error instanceof Error ? error.stack : undefined,
      userId: user.id,
    })
    return res.status(500).json({ error: 'Failed to create custom token' })
  }
}
