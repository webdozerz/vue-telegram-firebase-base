import { defineEventHandler, createError } from 'h3'
import { getDocument } from '../../utils/firestore'
import type { FirestoreUser } from '../../../app/types/firestore.types'
import type { ContextUser } from '../../types/h3'

export default defineEventHandler(async (event) => {
  console.log('[auth/me] Начало обработки запроса на получение данных пользователя')

  if (!event.context.user) {
    console.error('[auth/me] Пользователь не найден в контексте запроса')
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  const user = event.context.user as unknown as ContextUser

  console.log('[auth/me] Пользователь найден в контексте', {
    userId: user.id,
    telegramId: user.telegram_id,
    username: user.username
  })

  console.log('[auth/me] Запрос данных пользователя из Firestore', {
    userId: user.id
  })

  const userData = await getDocument<FirestoreUser>('users', user.id)

  if (!userData) {
    console.error('[auth/me] Пользователь не найден в Firestore', {
      userId: user.id
    })
    throw createError({
      statusCode: 404,
      message: 'User not found'
    })
  }

  console.log('[auth/me] Данные пользователя получены из Firestore', {
    userId: userData.id,
    telegramId: userData.telegram_id,
    username: userData.username
  })

  return {
    user: userData
  }
})
