import { defineEventHandler } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const client = await serverSupabaseClient(event)

  // Проверяем подключение к БД
  const { error } = await client
    .from('users')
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
