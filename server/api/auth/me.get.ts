import { defineEventHandler, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  console.log('[auth/me] Начало обработки запроса на получение данных пользователя')

  const user = event.context.user

  if (!user) {
    console.error('[auth/me] Пользователь не найден в контексте запроса')
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  console.log('[auth/me] Пользователь найден в контексте', {
    userId: user.id,
    telegramId: user.telegram_id,
    username: user.username
  })

  const client = await serverSupabaseClient(event)

  console.log('[auth/me] Запрос данных пользователя из БД', {
    userId: user.id
  })
  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) {
    console.error('[auth/me] Ошибка при получении данных пользователя из БД', {
      error: error.message,
      code: error.code,
      details: error.details
    })
    throw error
  }

  console.log('[auth/me] Данные пользователя получены из БД', {
    userId: data?.id,
    telegramId: data?.telegram_id,
    username: data?.username
  })

  return {
    user: data
  }
})
