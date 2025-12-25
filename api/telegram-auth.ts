/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import * as admin from 'firebase-admin'
import * as crypto from 'node:crypto'

// Инициализация Firebase Admin (только один раз)
if (!admin.apps.length) {
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')

  if (!privateKey || !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL) {
    console.error('Firebase Admin credentials are not properly configured')
  }
  else {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey,
      }),
    })
  }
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
    const urlParams = new URLSearchParams(initData)
    const hash = urlParams.get('hash')

    if (!hash) {
      return false
    }

    // Удаляем hash из параметров для проверки
    urlParams.delete('hash')

    // Сортируем параметры по ключу
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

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

    return calculatedHash === hash
  }
  catch (error) {
    console.error('Error verifying Telegram initData:', error)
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

    let user: TelegramUser | null = null
    if (userParam) {
      user = JSON.parse(decodeURIComponent(userParam)) as TelegramUser
    }

    const authDate = authDateParam ? Number.parseInt(authDateParam, 10) : null

    return { user, authDate }
  }
  catch (error) {
    console.error('Error parsing initData:', error)
    return { user: null, authDate: null }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
    console.error('TELEGRAM_BOT_TOKEN is not set')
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
    const maxAge = 24 * 60 * 60 // 24 часа
    if (now - authDate > maxAge) {
      return res.status(401).json({ error: 'initData expired' })
    }
  }

  try {
    // Создаем кастомный токен с uid = Telegram user ID (как строка)
    const customToken = await admin.auth().createCustomToken(String(user.id), {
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
    console.error('Error creating custom token:', error)
    return res.status(500).json({ error: 'Failed to create custom token' })
  }
}
