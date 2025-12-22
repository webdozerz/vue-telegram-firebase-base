import jwt from 'jsonwebtoken'
import { createDocument, updateDocument, getDocument, createReference, loadReference, deleteDocument } from './firestore'
import type { FirestoreUser, FirestoreUserSession } from '../../app/types/firestore.types'

const JWT_SECRET = process.env.JWT_SECRET!

export interface JWTPayload {
  jti: string // JWT ID (session id из Firestore)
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
  session: FirestoreUserSession
  user: FirestoreUser
}

// Генерация JWT с привязкой к сессии в Firestore
export async function generateSessionToken(user: User) {
  // Создаем запись сессии в Firestore
  const session = await createDocument<FirestoreUserSession>(
    'user_sessions',
    {
      user_id: user.id,
      telegram_init_data_hash: null, // сохраняем позже если нужно
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      last_active: null,
      created_at: null
    }
  )

  // Генерируем JWT с привязкой к сессии
  const payload: JWTPayload = {
    jti: session.id, // ID сессии из Firestore
    uid: user.id, // user.id из Firestore (string)
    tid: user.telegram_id, // telegram_id для быстрого поиска
    un: user.username || null,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60 // 30 дней
  }

  const token = jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256'
  })

  return { token, sessionId: session.id }
}

// Верификация JWT с проверкой сессии в Firestore
export async function verifySessionToken(token: string): Promise<SessionData | null> {
  try {
    // 1. Верифицируем JWT
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload

    // 2. Проверяем существование сессии в Firestore
    const session = await getDocument<FirestoreUserSession>('user_sessions', decoded.jti)

    if (!session) {
      console.log('[jwt utils] verifySessionToken: Session not found')
      return null
    }

    // Проверяем, не истекла ли сессия
    const expiresAt = new Date(session.expires_at)
    if (expiresAt <= new Date()) {
      console.log('[jwt utils] verifySessionToken: Session expired')
      return null
    }

    // 3. Загружаем пользователя по reference
    if (!session.user_id) {
      console.log('[jwt utils] verifySessionToken: Session has no user_id')
      return null
    }

    const userRef = createReference('users', session.user_id)
    const user = await loadReference<FirestoreUser>(userRef)

    if (!user) {
      console.log('[jwt utils] verifySessionToken: User not found')
      return null
    }

    // 4. Обновляем last_active
    await updateDocument<FirestoreUserSession>(
      'user_sessions',
      decoded.jti,
      {
        last_active: new Date().toISOString()
      }
    )

    return {
      payload: decoded,
      session,
      user
    }
  } catch (error) {
    console.error('[jwt utils] verifySessionToken: JWT verification failed:', error)
    return null
  }
}

// Отзыв токена (удаление сессии)
export async function revokeSessionToken(sessionId: string): Promise<boolean> {
  try {
    await deleteDocument('user_sessions', sessionId)
    return true
  } catch (error) {
    console.error('[jwt utils] revokeSessionToken: Error revoking session:', error)
    return false
  }
}
