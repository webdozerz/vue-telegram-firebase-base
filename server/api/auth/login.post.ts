import { defineEventHandler, readBody, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { validateAndGetUser } from '../../utils/telegram'
import { generateSessionToken } from '../../utils/jwt'

export default defineEventHandler(async (event) => {
  console.log('[auth/login] Начало обработки запроса на логин')

  try {
    const { initData } = await readBody(event)

    console.log('[auth/login] Получен initData', {
      hasInitData: !!initData,
      initDataLength: initData?.length || 0,
      initDataPreview: initData ? `${initData.substring(0, 50)}...` : null
    })

    if (!initData) {
      console.error('[auth/login] initData отсутствует в запросе')
      throw createError({
        statusCode: 400,
        message: 'initData is required'
      })
    }

    const client = await serverSupabaseClient(event)

    // 1. Валидируем Telegram данные и получаем пользователя ИЗ НАШЕЙ БД
    console.log('[auth/login] Шаг 1: Валидация Telegram данных и получение пользователя из БД')
    const user = await validateAndGetUser(client, initData)

    if (!user) {
      console.error('[auth/login] Пользователь равен null после validateAndGetUser')
      throw createError({
        statusCode: 500,
        message: 'Failed to get or create user'
      })
    }

    console.log('[auth/login] Пользователь получен из БД', {
      userId: user.id,
      telegramId: user.telegram_id,
      username: user.username,
      displayName: user.display_name
    })

    // 2. Генерируем JWT токен с привязкой к сессии в БД
    console.log('[auth/login] Шаг 2: Генерация JWT токена с привязкой к сессии')
    const { token } = await generateSessionToken(client, user)
    console.log('[auth/login] Токен сгенерирован', {
      tokenLength: token.length,
      tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
    })

    // 3. Возвращаем токен и данные пользователя (только нужные поля)
    console.log('[auth/login] Шаг 3: Возврат токена и данных пользователя')
    const response = {
      success: true,
      token,
      user: {
        id: user.id,
        telegram_id: user.telegram_id,
        username: user.username,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
        bio: user.bio,
        tech_stack: user.tech_stack,
        created_at: user.created_at
      }
    }
    console.log('[auth/login] Логин успешен', {
      userId: response.user.id,
      telegramId: response.user.telegram_id
    })
    return response
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    const errorStack = error instanceof Error ? error.stack : undefined
    const errorName = error instanceof Error ? error.name : 'UnknownError'

    console.error('[auth/login] Ошибка при обработке логина', {
      name: errorName,
      message: errorMessage,
      stack: errorStack,
      error: error
    })

    // Для разработки: создаем тестового пользователя если ошибка валидации
    if (process.env.NODE_ENV === 'development' && error instanceof Error && error.message?.includes('Invalid Telegram')) {
      console.warn('[auth/login] Режим разработки: возврат тестового пользователя')
      // Можно вернуть тестового пользователя для разработки
      return {
        success: true,
        token: 'dev-token-for-testing',
        user: {
          id: 'dev-user-id',
          telegram_id: '123456789',
          username: 'dev_user',
          display_name: 'Developer',
          avatar_url: null,
          bio: 'Тестовый пользователь',
          tech_stack: ['vue', 'nuxt'],
          created_at: new Date().toISOString()
        }
      }
    }

    // Если это уже ошибка от createError (h3), возвращаем её как есть
    if (error && typeof error === 'object' && 'statusCode' in error) {
      console.error('[auth/login] Перебрасываем ошибку createError', {
        statusCode: (error as { statusCode?: number }).statusCode,
        message: errorMessage
      })
      throw error
    }

    // Возвращаем детальную ошибку
    const statusCode = errorMessage.includes('not configured') ? 500 : 401
    console.error('[auth/login] Создаем новую ошибку', {
      statusCode,
      message: errorMessage
    })

    throw createError({
      statusCode,
      message: errorMessage || 'Authentication failed',
      data: {
        originalError: errorMessage,
        errorName
      }
    })
  }
})
