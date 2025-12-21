import { defineEventHandler } from 'h3'
import { db } from '../utils/supabase'

export default defineEventHandler(async () => {
  // Проверяем подключение к БД
  const { error } = await db.users
    .select('count')
    .limit(1)

  const dbStatus = !error ? 'connected' : 'disconnected'

  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: dbStatus,
    environment: process.env.NODE_ENV || 'development'
  }
})
