import { defineEventHandler, getRequestHeaders, getCookie, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { verifySessionToken } from '../utils/jwt'

export default defineEventHandler(async (event) => {
  // Получаем путь запроса (может быть из event.path или event.node.req.url)
  const requestPath = event.path || event.node.req.url?.split('?')[0] || ''
  const method = event.method || event.node.req.method || 'GET'

  // Пропускаем все запросы, которые не начинаются с /api/
  if (!requestPath.startsWith('/api/')) {
    return
  }

  // Публичные маршруты
  const publicPaths = ['/api/auth/login', '/api/projects', '/api/health']
  const isPublic = publicPaths.some(path => requestPath.startsWith(path))

  // GET запросы к публичным endpoints - публичные (для пререндеринга)
  const publicGetEndpoints = [
    '/api/projects',
    '/api/users',
    '/api/comments',
    '/api/likes',
    '/api/ratings',
    '/api/views'
  ]

  // Проверяем, является ли запрос публичным GET запросом
  const isPublicGet = method === 'GET' && publicGetEndpoints.some(path => requestPath.startsWith(path))

  if (isPublicGet) {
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
