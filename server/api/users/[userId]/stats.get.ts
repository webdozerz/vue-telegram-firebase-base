import { defineEventHandler, getRouterParam, createError } from 'h3'
import { getCollection } from '../../../utils/firestore'
import type { FirestoreProject } from '../../../../app/types/firestore.types'

export default defineEventHandler(async (event) => {
  const userId = getRouterParam(event, 'userId')
  const projectsCollection = getCollection('projects')

  if (!userId) {
    throw createError({
      statusCode: 400,
      message: 'User ID is required'
    })
  }

  try {
    // Получаем все проекты пользователя
    const projectsSnapshot = await projectsCollection
      .where('owner_id', '==', userId)
      .get()

    // Вычисляем сумму лайков (score_count) всех проектов
    let totalLikes = 0
    let totalProjects = 0
    let totalRating = 0
    let projectsWithRating = 0

    projectsSnapshot.docs.forEach((doc) => {
      const project = doc.data() as FirestoreProject
      totalProjects++

      if (project.score_count !== null && project.score_count !== undefined) {
        totalLikes += project.score_count
      }

      if (project.score_avg !== null && project.score_avg !== undefined) {
        totalRating += project.score_avg
        projectsWithRating++
      }
    })

    const averageRating = projectsWithRating > 0 ? totalRating / projectsWithRating : 0

    return {
      userId,
      totalProjects,
      totalLikes,
      averageRating: Math.round(averageRating * 10) / 10, // Округляем до 1 знака после запятой
      projectsWithRating
    }
  } catch (error) {
    console.error('[users/[userId]/stats.get] Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch user stats'
    })
  }
})
