import { defineEventHandler, getRequestHeaders, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { verifySessionToken } from '../utils/jwt'

export default defineEventHandler(async (event) => {
  // Получаем путь запроса (может быть из event.path или event.node.req.url)
  const requestPath = event.path || event.node.req.url?.split('?')[0] || ''
  const method = event.method || event.node.req.method || 'GET'

  console.log('[auth middleware] Обработка запроса', {
    path: requestPath,
    method,
    url: event.node.req.url
  })

  // Пропускаем все запросы, которые не начинаются с /api/
  if (!requestPath.startsWith('/api/')) {
    console.log('[auth middleware] Запрос не начинается с /api/, пропускаем')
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
    console.log('[auth middleware] Публичный GET запрос, пропускаем проверку авторизации')
    return
  }

  // Маршруты авторизации - публичные
  if (isPublic) {
    console.log('[auth middleware] Публичный маршрут, пропускаем проверку авторизации', {
      path: requestPath
    })
    return
  }

  console.log('[auth middleware] Защищенный маршрут, требуется авторизация', {
    path: requestPath,
    method
  })

  // Получаем токен из Authorization header
  const authHeader = getRequestHeaders(event).authorization
  const token = authHeader?.replace('Bearer ', '')

  console.log('[auth middleware] Проверка токена', {
    hasAuthHeader: !!authHeader,
    hasToken: !!token,
    tokenLength: token?.length || 0,
    tokenPreview: token ? `${token.substring(0, 20)}...${token.substring(token.length - 20)}` : null
  })

  if (!token) {
    console.error('[auth middleware] Токен не предоставлен', {
      path: requestPath,
      method,
      headers: Object.keys(getRequestHeaders(event))
    })
    throw createError({
      statusCode: 401,
      message: 'Требуется авторизация. Токен не предоставлен.'
    })
  }

  const client = await serverSupabaseClient(event)

  // Верифицируем токен и проверяем сессию в БД
  console.log('[auth middleware] Верификация токена и проверка сессии в БД')
  const sessionData = await verifySessionToken(client, token as string)

  if (!sessionData) {
    console.error('[auth middleware] Токен невалиден или истек', {
      path: requestPath,
      method,
      tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
    })
    throw createError({
      statusCode: 401,
      message: 'Невалидный или истекший токен'
    })
  }

  console.log('[auth middleware] Токен валиден, пользователь авторизован', {
    userId: sessionData.user.id,
    telegramId: sessionData.user.telegram_id,
    username: sessionData.user.username,
    sessionId: sessionData.session.id
  })

  // Добавляем пользователя в контекст (структура как в нашей БД)
  event.context.user = {
    id: sessionData.user.id,
    telegram_id: sessionData.user.telegram_id,
    username: sessionData.user.username,
    display_name: sessionData.user.display_name,
    avatar_url: sessionData.user.avatar_url,
    sessionId: sessionData.session.id
  }

  console.log('[auth middleware] Пользователь добавлен в контекст запроса')
})
