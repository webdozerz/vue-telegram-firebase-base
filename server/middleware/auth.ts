import { defineEventHandler, getRequestHeaders, getCookie, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { verifySessionToken } from '../utils/jwt'

export default defineEventHandler(async (event) => {
  // Публичные маршруты
  const publicPaths = ['/api/auth/login', '/api/projects', '/api/health']
  const isPublic = publicPaths.some(path => event.path?.startsWith(path))

  // GET запросы к проектам - публичные
  if (event.path?.startsWith('/api/projects') && event.method === 'GET') {
    return
  }

  // Маршруты авторизации - публичные
  if (isPublic) {
    return
  }

  // Получаем токен из Authorization header или из cookie
  const authHeader = getRequestHeaders(event).authorization
  let token = authHeader?.replace('Bearer ', '')

  // Если токена нет в header, пытаемся получить из cookie
  if (!token) {
    const cookies = getCookie(event, 'token')
    token = cookies || undefined
  }

  if (!token) {
    throw createError({
      statusCode: 401,
      message: 'Требуется авторизация. Токен не предоставлен.'
    })
  }

  const client = await serverSupabaseClient(event)

  // Верифицируем токен и проверяем сессию в БД
  const sessionData = await verifySessionToken(client, token as string)

  if (!sessionData) {
    throw createError({
      statusCode: 401,
      message: 'Невалидный или истекший токен'
    })
  }

  // Добавляем пользователя в контекст (структура как в нашей БД)
  event.context.user = {
    id: sessionData.user.id,
    telegram_id: sessionData.user.telegram_id,
    username: sessionData.user.username,
    display_name: sessionData.user.display_name,
    avatar_url: sessionData.user.avatar_url,
    sessionId: sessionData.session.id
  }
})
