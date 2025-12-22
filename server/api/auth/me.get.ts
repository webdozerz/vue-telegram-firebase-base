import { defineEventHandler, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  const client = await serverSupabaseClient(event)

  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) throw error

  return {
    user: data
  }
})
