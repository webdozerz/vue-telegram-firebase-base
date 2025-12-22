import { defineEventHandler, getQuery, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const client = await serverSupabaseClient(event)

  let request = client.from('users').select('*')

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 100
  const start = (page - 1) * limit
  const end = start + limit - 1

  request = request.range(start, end)

  // Сортировка
  request = request.order('created_at', { ascending: false })

  const { data: users, error, count } = await request

  if (error) {
    console.error('Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch users'
    })
  }

  return {
    users,
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit)
    }
  }
})
