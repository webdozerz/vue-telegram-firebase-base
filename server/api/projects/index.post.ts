import { defineEventHandler, readBody, createError } from 'h3'
import { createDocument, loadReference, createReference } from '../../utils/firestore'
import type { FirestoreProject, FirestoreUser, ProjectWithAuthor } from '../../../app/types/firestore.types'
import type { ContextUser } from '../../types/h3'

export default defineEventHandler(async (event) => {
  if (!event.context.user) {
    throw createError({
      statusCode: 401,
      message: 'Not authenticated'
    })
  }

  const user = event.context.user as unknown as ContextUser

  const body = await readBody(event)
  const {
    title,
    short_description,
    full_description,
    description,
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

  const projectDescription = description || short_description || full_description
  if (!projectDescription || projectDescription.length < 10) {
    throw createError({
      statusCode: 400,
      message: 'Description must be at least 10 characters'
    })
  }

  // Создаем проект
  const project = await createDocument<FirestoreProject>(
    'projects',
    {
      owner_id: user.id,
      title,
      description: projectDescription,
      tags: tags || [],
      demo_url: demo_url || null,
      repo_url: repo_url || null,
      score_avg: null,
      score_count: null
    }
  )

  // Загружаем данные владельца
  const ownerRef = createReference('users', project.owner_id)
  const owner = await loadReference<FirestoreUser>(ownerRef)

  const projectWithAuthor: ProjectWithAuthor = {
    ...project,
    owner: owner || undefined
  }

  return {
    project: projectWithAuthor
  }
})
