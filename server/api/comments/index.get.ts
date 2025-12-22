import { defineEventHandler, getQuery, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const client = await serverSupabaseClient(event)

  let request = client.from('comments').select('*')

  // Фильтры
  if (query.project_id) {
    const projectId = typeof query.project_id === 'string' ? parseInt(query.project_id, 10) : query.project_id
    if (!isNaN(projectId as number)) {
      request = request.eq('project_id', projectId as number)
    }
  }

  if (query.user_id) {
    const userId = typeof query.user_id === 'string' ? parseInt(query.user_id, 10) : query.user_id
    if (!isNaN(userId as number)) {
      request = request.eq('user_id', userId as number)
    }
  }

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 100
  const start = (page - 1) * limit
  const end = start + limit - 1

  request = request.range(start, end)

  // Сортировка
  request = request.order('created_at', { ascending: false })

  const { data: comments, error, count } = await request

  if (error) {
    console.error('Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch comments'
    })
  }

  return {
    comments,
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit)
    }
  }
})
