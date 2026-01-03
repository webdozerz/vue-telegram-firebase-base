/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import * as crypto from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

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
 * Инициализирует Firebase Admin SDK
 * Сначала проверяет файл cert.json, затем переменную окружения
 */
async function initializeFirebaseAdmin(): Promise<boolean> {
  if (getApps().length > 0) {
    return true
  }

  try {
    // Сначала пробуем прочитать из файла cert.json
    try {
      const certPath = join(process.cwd(), 'cert.json')
      const certContent = await readFile(certPath, 'utf-8')
      const credentials = JSON.parse(certContent)

      // Обрабатываем private_key (заменяем \\n на \n)
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n')
      }

      initializeApp({
        credential: cert(credentials),
      })
      console.log('[TelegramAuth] Firebase Admin SDK инициализирован из cert.json')
      return true
    }
    catch {
      // Если файл не найден, пробуем переменную окружения
      const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS
      if (!credentialsJson) {
        console.error('[TelegramAuth] Не найдены credentials (ни файл, ни env переменная)')
        return false
      }

      const credentials = JSON.parse(credentialsJson)

      // Обрабатываем private_key (заменяем \\n на \n)
      if (credentials.private_key) {
        credentials.private_key = credentials.private_key.replace(/\\n/g, '\n')
      }

      initializeApp({
        credential: cert(credentials),
      })
      console.log('[TelegramAuth] Firebase Admin SDK инициализирован из env переменной')
      return true
    }
  }
  catch (error) {
    console.error('[TelegramAuth] Ошибка инициализации Firebase Admin SDK:', error instanceof Error ? error.message : String(error))
    return false
  }
}

/**
 * Проверяет подпись Telegram initData
 */
function verifyTelegramInitData(initData: string, botToken: string): boolean {
  try {
    const urlParams = new URLSearchParams(initData)
    const hash = urlParams.get('hash')

    if (!hash) {
      return false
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

    return calculatedHash === hash
  }
  catch {
    return false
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

  if (isLocalhost) {
    // Устанавливаем конкретный origin для localhost (важно для credentials)
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Max-Age', '86400') // 24 часа
  }
  else if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Allow-Credentials', 'true')
    res.setHeader('Access-Control-Max-Age', '86400')
  }
  else {
    // Если origin не определен или не разрешен, все равно устанавливаем базовые заголовки
    // для preflight запросов (но без Access-Control-Allow-Origin)
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS, GET')
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With')
    res.setHeader('Access-Control-Max-Age', '86400')
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  handleCORS(req, res)

  // Обрабатываем preflight запрос
  if (req.method === 'OPTIONS') {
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
    console.error('[TelegramAuth] TELEGRAM_BOT_TOKEN не установлен')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  // Проверяем подпись
  if (!verifyTelegramInitData(initData, botToken)) {
    return res.status(401).json({ error: 'Invalid Telegram initData signature' })
  }

  // Парсим данные
  const { user, authDate } = parseInitData(initData)

  if (!user || !user.id) {
    return res.status(400).json({ error: 'User data not found in initData' })
  }

  // Проверяем срок действия (24 часа)
  if (authDate) {
    const now = Math.floor(Date.now() / 1000)
    const maxAge = 24 * 60 * 60
    if (now - authDate > maxAge) {
      return res.status(401).json({ error: 'initData expired' })
    }
  }

  // Инициализируем Firebase Admin SDK
  const isInitialized = await initializeFirebaseAdmin()
  if (!isInitialized) {
    console.error('[TelegramAuth] Firebase Admin SDK не инициализирован')
    return res.status(500).json({ error: 'Firebase Admin SDK not initialized' })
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
