import jwt from 'jsonwebtoken'
import { createReference, loadReference } from './firestore'
import type { FirestoreUser } from '../../app/types/firestore.types'
import { randomBytes } from 'crypto'

const JWT_SECRET = process.env.JWT_SECRET!

export interface JWTPayload {
  jti: string // JWT ID (случайный идентификатор)
  uid: string // user.id (string из Firestore)
  tid: string // telegram_id (для быстрого поиска)
  un?: string | null // username (опционально)
  iat: number
  exp: number
}

interface User {
  id: string
  telegram_id: string
  username: string | null
}

interface SessionData {
  payload: JWTPayload
  user: FirestoreUser
}

// Генерация JWT токена
export async function generateSessionToken(user: User) {
  // Генерируем случайный ID для токена
  const jti = randomBytes(16).toString('hex')

  // Генерируем JWT
  const payload: JWTPayload = {
    jti, // Случайный идентификатор токена
    uid: user.id, // user.id из Firestore (string)
    tid: user.telegram_id, // telegram_id для быстрого поиска
    un: user.username || null,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60 // 30 дней
  }

  const token = jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256'
  })

  return { token }
}

// Верификация JWT токена
export async function verifySessionToken(token: string): Promise<SessionData | null> {
  try {
    // 1. Верифицируем JWT
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload

    // 2. Загружаем пользователя по ID из токена
    const userRef = createReference('users', decoded.uid)
    const user = await loadReference<FirestoreUser>(userRef)

    if (!user) {
      console.log('[jwt utils] verifySessionToken: User not found')
      return null
    }

    return {
      payload: decoded,
      user
    }
  } catch (error) {
    console.error('[jwt utils] verifySessionToken: JWT verification failed:', error)
    return null
  }
}
