import { defineEventHandler, readBody, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import type { Database } from '../../../database.types'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  const client = await serverSupabaseClient<Database>(event)

  const body = await readBody(event)
  const {
    title,
    short_description,
    full_description,
    tags,
    demo_url,
    repo_url
  } = body

  // Валидация
  if (!title || title.length < 3) {
    throw createError({
      statusCode: 400,
      message: 'Title must be at least 3 characters'
    })
  }

  if (!short_description || short_description.length < 10) {
    throw createError({
      statusCode: 400,
      message: 'Short description must be at least 10 characters'
    })
  }

  // Создаем проект
  const { data, error } = await client
    .from('projects')
    .insert({
      owner_id: user.id,
      title,
      short_description,
      full_description: full_description || null,
      tags: tags || [],
      demo_url: demo_url || null,
      repo_url: repo_url || null
    } as never)
    .select(`
      *,
      users!owner_id (
        id,
        username,
        display_name,
        avatar_url
      )
    `)
    .single()

  if (error) throw error

  return {
    project: data
  }
})
