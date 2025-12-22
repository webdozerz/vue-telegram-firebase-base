import { defineEventHandler, getQuery, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const client = await serverSupabaseClient(event)

  // Базовый запрос с JOIN на users (наша структура БД)
  let request = client
    .from('projects')
    .select(`
      *,
      users!owner_id (
        id,
        telegram_id,
        username,
        display_name,
        avatar_url,
        tech_stack
      )
    `)

  // Фильтры
  if (query.tags) {
    const tags = Array.isArray(query.tags) ? query.tags : [query.tags]
    request = request.contains('tags', tags)
  }

  if (query.user_id) {
    const userId = typeof query.user_id === 'string' ? parseInt(query.user_id, 10) : query.user_id
    if (!isNaN(userId as number)) {
      request = request.eq('owner_id', userId as number)
    }
  }

  // Сортировка (по нашей БД структуре)
  if (query.sort === 'popular') {
    request = request.order('score_count', { ascending: false })
  } else if (query.sort === 'best') {
    request = request.order('score_avg', { ascending: false })
  } else {
    request = request.order('created_at', { ascending: false })
  }

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 20
  const start = (page - 1) * limit
  const end = start + limit - 1

  request = request.range(start, end)

  const { data: projects, error, count } = await request

  if (error) {
    console.error('Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch projects'
    })
  }

  return {
    projects,
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit)
    }
  }
})
