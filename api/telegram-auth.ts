/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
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

// Инициализация Firebase Admin SDK на уровне модуля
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

      console.log('[TelegramAuth] ✅ Инициализация Firebase Admin SDK')
      initializeApp({
        credential: cert(credentials),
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
function verifyTelegramInitData(initData: string, botToken: string): { valid: boolean, reason?: string } {
  try {
    const urlParams = new URLSearchParams(initData)
    const hash = urlParams.get('hash')

    if (!hash) {
      console.error('[TelegramAuth] ❌ Hash не найден в initData')
      return { valid: false, reason: 'hash_not_found' }
    }

    urlParams.delete('hash')

    const entries = [...urlParams.entries()]
    const dataCheckString = entries
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest()

    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex')

    const isValid = calculatedHash === hash

    if (!isValid) {
      console.error('[TelegramAuth] ❌ Неверная подпись initData:', {
        receivedHash: hash,
        calculatedHash,
        dataCheckString: `${dataCheckString.substring(0, 200)}...`,
        hasBotToken: !!botToken,
        botTokenLength: botToken?.length,
        initDataLength: initData.length,
        initDataPreview: `${initData.substring(0, 100)}...`,
      })
    }

    return isValid
      ? { valid: true }
      : { valid: false, reason: 'invalid_signature' }
  }
  catch (error) {
    console.error('[TelegramAuth] ❌ Ошибка при проверке подписи:', error instanceof Error ? error.message : String(error))
    return { valid: false, reason: 'verification_error' }
  }
}

/**
 * Парсит initData и извлекает данные пользователя
 */
function parseInitData(initData: string): { user: TelegramUser | null, authDate: number | null } {
  try {
    const urlParams = new URLSearchParams(initData)
    const userParam = urlParams.get('user')
    const authDateParam = urlParams.get('auth_date')

    const user = userParam ? JSON.parse(decodeURIComponent(userParam)) as TelegramUser : null
    const authDate = authDateParam ? Number.parseInt(authDateParam, 10) : null

    return { user, authDate }
  }
  catch {
    return { user: null, authDate: null }
  }
}

/**
 * Обрабатывает CORS заголовки
 */
function handleCORS(req: VercelRequest, res: VercelResponse): void {
  const origin = req.headers.origin || req.headers.referer
  const allowedOrigins = ['https://pphub.vercel.app']

  // Для localhost всегда разрешаем (включая различные порты)
  const isLocalhost = origin && (
    origin.includes('localhost')
    || origin.includes('127.0.0.1')
    || origin.includes('0.0.0.0')
  )

  console.log('[TelegramAuth] 🌐 CORS обработка:', {
    origin,
    referer: req.headers.referer,
    isLocalhost,
    isAllowed: origin && allowedOrigins.includes(origin),
    allowedOrigins,
  })

  if (isLocalhost) {
    // Устанавливаем конкретный origin для localhost (важно для credentials)
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Max-Age', '86400') // 24 часа
    console.log('[TelegramAuth] ✅ CORS установлен для localhost:', origin)
  }
  else if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Max-Age', '86400')
    console.log('[TelegramAuth] ✅ CORS установлен для разрешенного origin:', origin)
  }
  else {
    // Если origin не определен или не разрешен, все равно устанавливаем базовые заголовки
    // для preflight запросов (но без Access-Control-Allow-Origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Max-Age', '86400')
    console.warn('[TelegramAuth] ⚠️ CORS: origin не разрешен, установлены только базовые заголовки:', origin)
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('[TelegramAuth] 📥 Входящий запрос:', {
    method: req.method,
    url: req.url,
    origin: req.headers.origin,
    referer: req.headers.referer,
    contentType: req.headers['content-type'],
    hasBody: !!req.body,
  })

  handleCORS(req, res)

  // Обрабатываем preflight запрос
  if (req.method === 'OPTIONS') {
    console.log('[TelegramAuth] ✅ Preflight запрос обработан')
    return res.status(200).end()
  }

  // Только POST запросы
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { initData } = req.body

  if (!initData || typeof initData !== 'string') {
    return res.status(400).json({ error: 'initData is required and must be a string' })
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN
  if (!botToken) {
    console.error('[TelegramAuth] ❌ TELEGRAM_BOT_TOKEN не установлен')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  console.log('[TelegramAuth] 🔍 Проверка запроса:', {
    hasInitData: !!initData,
    initDataLength: initData.length,
    initDataPreview: `${initData.substring(0, 100)}...`,
    hasBotToken: !!botToken,
    botTokenLength: botToken.length,
    botTokenPreview: `${botToken.substring(0, 10)}...${botToken.substring(botToken.length - 5)}`,
  })

  // Проверяем подпись
  const signatureCheck = verifyTelegramInitData(initData, botToken)
  if (!signatureCheck.valid) {
    console.error('[TelegramAuth] ❌ Проверка подписи не пройдена:', {
      reason: signatureCheck.reason,
      initDataLength: initData.length,
    })
    return res.status(401).json({
      error: 'Invalid Telegram initData signature',
      reason: signatureCheck.reason,
    })
  }

  console.log('[TelegramAuth] ✅ Подпись валидна')

  // Парсим данные
  const { user, authDate } = parseInitData(initData)

  if (!user || !user.id) {
    console.error('[TelegramAuth] ❌ Данные пользователя не найдены в initData:', {
      hasUser: !!user,
      userId: user?.id,
      authDate,
    })
    return res.status(400).json({ error: 'User data not found in initData' })
  }

  console.log('[TelegramAuth] ✅ Данные пользователя извлечены:', {
    userId: user.id,
    firstName: user.first_name,
    username: user.username,
    authDate,
  })

  // Проверяем срок действия (24 часа)
  if (authDate) {
    const now = Math.floor(Date.now() / 1000)
    const maxAge = 24 * 60 * 60
    const age = now - authDate

    console.log('[TelegramAuth] 🔍 Проверка срока действия:', {
      authDate,
      now,
      age,
      maxAge,
      ageHours: Math.floor(age / 3600),
      isValid: age <= maxAge,
    })

    if (age > maxAge) {
      console.error('[TelegramAuth] ❌ initData истек:', {
        authDate,
        now,
        age,
        ageHours: Math.floor(age / 3600),
        maxAgeHours: 24,
      })
      return res.status(401).json({ error: 'initData expired' })
    }
  }

  // Проверяем, что Firebase Admin SDK инициализирован
  if (!firebaseAdminInitialized || getApps().length === 0) {
    console.error('[TelegramAuth] ❌ Firebase Admin SDK не инициализирован')
    return res.status(500).json({ error: 'Firebase Admin SDK not initialized' })
  }

  // Проверяем, что getAuth доступен
  if (typeof getAuth !== 'function') {
    console.error('[TelegramAuth] ❌ getAuth is not available')
    return res.status(500).json({ error: 'Firebase Admin Auth not available' })
  }

  try {
    const customToken = await getAuth().createCustomToken(String(user.id), {
      telegram_id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      username: user.username,
      language_code: user.language_code,
      is_premium: user.is_premium,
    })

    return res.status(200).json({ token: customToken })
  }
  catch (error) {
    console.error('[TelegramAuth] Ошибка при создании custom token:', error instanceof Error ? error.message : String(error))
    return res.status(500).json({ error: 'Failed to create custom token' })
  }
}
