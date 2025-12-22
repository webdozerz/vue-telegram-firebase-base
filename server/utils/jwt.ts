import jwt from 'jsonwebtoken'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createServiceClient } from './supabase'

interface User {
  id: number
  telegram_id: string
  username: string | null
}

const JWT_SECRET = process.env.JWT_SECRET!

export interface JWTPayload {
  jti: string // JWT ID (session id из БД)
  uid: number // user.id (number из нашей БД)
  tid: string // telegram_id (для быстрого поиска)
  un?: string | null // username (опционально)
  iat: number
  exp: number
}

// Генерация JWT с привязкой к сессии в БД
export async function generateSessionToken(client: SupabaseClient, user: User) {
  // Используем service client для создания сессии (обходит RLS)
  const serviceClient = createServiceClient()

  // Создаем запись сессии в БД
  const { data: session, error } = await serviceClient
    .from('user_sessions')
    .insert({
      user_id: user.id,
      telegram_init_data_hash: null, // сохраняем позже если нужно
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    })
    .select()
    .single()

  if (error) throw error

  // Генерируем JWT с привязкой к сессии
  const payload: JWTPayload = {
    jti: session.id, // ID сессии из БД
    uid: user.id, // user.id из нашей таблицы users (number)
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

// Верификация JWT с проверкой сессии в БД
export async function verifySessionToken(client: SupabaseClient, token: string) {
  try {
    // 1. Верифицируем JWT
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload

    // 2. Проверяем существование сессии в БД
    const { data: session, error } = await client
      .from('user_sessions')
      .select('*, users!inner(*)')
      .eq('id', decoded.jti)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (error || !session) {
      console.log('Session not found or expired')
      return null
    }

    // 3. Обновляем last_active
    await client
      .from('user_sessions')
      .update({ last_active: new Date().toISOString() })
      .eq('id', decoded.jti)

    return {
      payload: decoded,
      session,
      user: session.users
    }
  } catch (error) {
    console.error('JWT verification failed:', error)
    return null
  }
}

// Отзыв токена (удаление сессии)
export async function revokeSessionToken(client: SupabaseClient, sessionId: string) {
  const { error } = await client
    .from('user_sessions')
    .delete()
    .eq('id', sessionId)

  return !error
}
