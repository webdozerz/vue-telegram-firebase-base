import { defineEventHandler, readBody, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { validateAndGetUser } from '../../utils/telegram'
import { generateSessionToken } from '../../utils/jwt'

export default defineEventHandler(async (event) => {
  try {
    const { initData } = await readBody(event)

    if (!initData) {
      throw createError({
        statusCode: 400,
        message: 'initData is required'
      })
    }

    const client = await serverSupabaseClient(event)

    // 1. Валидируем Telegram данные и получаем пользователя ИЗ НАШЕЙ БД
    const user = await validateAndGetUser(client, initData)

    // 2. Генерируем JWT токен с привязкой к сессии в БД
    const { token } = await generateSessionToken(client, user)

    // 3. Возвращаем токен и данные пользователя (только нужные поля)
    return {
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
  } catch (error: unknown) {
    console.error('Auth error:', error)

    // Для разработки: создаем тестового пользователя если ошибка валидации
    if (process.env.NODE_ENV === 'development' && error instanceof Error && error.message?.includes('Invalid Telegram')) {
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

    throw createError({
      statusCode: 401,
      message: error instanceof Error ? error.message : 'Authentication failed'
    })
  }
})
