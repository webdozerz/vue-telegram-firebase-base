import { defineEventHandler, createError } from 'h3'
import { db } from '../../utils/supabase'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  const { data, error } = await db.users
    .select('*')
    .eq('id', user.user_id)
    .single()

  if (error) throw error

  return {
    user: data
  }
})
