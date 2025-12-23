import { defineEventHandler, getQuery, createError } from 'h3'
import { getCollection, loadReference, createReference } from '../../utils/firestore'
import type { FirestoreProject, FirestoreUser, ProjectWithAuthor } from '../../../app/types/firestore.types'
import type { Query, CollectionReference } from 'firebase-admin/firestore'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const projectsCollection = getCollection('projects')

  // Строим запрос (всегда возвращаем все проекты)
  let firestoreQuery: Query | CollectionReference = projectsCollection

  // Фильтры
  if (query.tags) {
    const tags = Array.isArray(query.tags) ? query.tags : [query.tags]
    // Firestore не поддерживает array-contains для нескольких элементов напрямую
    // Используем первый тег для фильтрации (можно улучшить через composite queries)
    if (tags.length > 0) {
      firestoreQuery = firestoreQuery.where('tags', 'array-contains', tags[0])
    }
  }

  // Поиск по названию будет выполняться на клиенте после получения данных
  // чтобы избежать конфликтов с orderBy и необходимости создания индексов

  // Сортировка
  if (query.sort === 'popular') {
    firestoreQuery = firestoreQuery.orderBy('score_count', 'desc')
  } else if (query.sort === 'best') {
    firestoreQuery = firestoreQuery.orderBy('score_avg', 'desc')
  } else {
    firestoreQuery = firestoreQuery.orderBy('created_at', 'desc')
  }

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 20

  if (page > 1 && query.startAfter) {
    const startAfterDoc = await projectsCollection.doc(query.startAfter as string).get()
    if (startAfterDoc.exists) {
      firestoreQuery = firestoreQuery.startAfter(startAfterDoc)
    }
  }

  firestoreQuery = firestoreQuery.limit(limit)

  try {
    const snapshot = await firestoreQuery.get()
    const projects = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FirestoreProject[]

    // Загружаем связанные данные пользователей (owners)
    let projectsWithAuthors: ProjectWithAuthor[] = await Promise.all(
      projects.map(async (project) => {
        const ownerRef = createReference('users', project.owner_id)
        const owner = await loadReference<FirestoreUser>(ownerRef)

        return {
          ...project,
          owner: owner || undefined
        }
      })
    )

    // Фильтрация по поисковому запросу на клиенте
    const searchQuery = query.search as string | undefined
    if (searchQuery && searchQuery.trim()) {
      const searchLower = searchQuery.toLowerCase().trim()
      projectsWithAuthors = projectsWithAuthors.filter((project) => {
        const title = (typeof project.title === 'string' ? project.title.toLowerCase() : '') || ''
        const description = (typeof project.description === 'string' ? project.description.toLowerCase() : '') || ''
        return title.includes(searchLower) || description.includes(searchLower)
      })
    }

    // Для Firestore точный подсчет требует отдельного запроса
    // Возвращаем приблизительное значение на основе наличия следующей страницы
    const hasNextPage = snapshot.docs.length === limit
    const total = hasNextPage ? (page * limit) + 1 : (page - 1) * limit + projects.length

    const lastDoc = snapshot.docs[snapshot.docs.length - 1]
    const nextCursor = snapshot.docs.length === limit && lastDoc
      ? lastDoc.id
      : null

    return {
      projects: projectsWithAuthors,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        nextCursor
      }
    }
  } catch (error) {
    console.error('[projects/index.get] Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch projects'
    })
  }
})
