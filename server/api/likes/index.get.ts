import { defineEventHandler, getQuery, createError } from 'h3'
import { getCollection } from '../../utils/firestore'
import type { FirestoreLike } from '../../../app/types/firestore.types'
import type { Query, CollectionReference } from 'firebase-admin/firestore'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const likesCollection = getCollection('likes')

  // Строим запрос
  let firestoreQuery: Query | CollectionReference = likesCollection

  // Фильтры
  if (query.project_id) {
    const projectId = query.project_id as string
    firestoreQuery = firestoreQuery.where('project_id', '==', projectId)
  }

  if (query.user_id) {
    const userId = query.user_id as string
    firestoreQuery = firestoreQuery.where('user_id', '==', userId)
  }

  // Сортировка
  firestoreQuery = firestoreQuery.orderBy('created_at', 'desc')

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 100

  if (page > 1 && query.startAfter) {
    const startAfterDoc = await likesCollection.doc(query.startAfter as string).get()
    if (startAfterDoc.exists) {
      firestoreQuery = firestoreQuery.startAfter(startAfterDoc)
    }
  }

  firestoreQuery = firestoreQuery.limit(limit)

  try {
    const snapshot = await firestoreQuery.get()
    const likes = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FirestoreLike[]

    // Для Firestore точный подсчет требует отдельного запроса
    // Возвращаем приблизительное значение на основе наличия следующей страницы
    const hasNextPage = snapshot.docs.length === limit
    const total = hasNextPage ? (page * limit) + 1 : (page - 1) * limit + likes.length

    const lastDoc = snapshot.docs[snapshot.docs.length - 1]
    const nextCursor = snapshot.docs.length === limit && lastDoc
      ? lastDoc.id
      : null

    return {
      likes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        nextCursor
      }
    }
  } catch (error) {
    console.error('[likes/index.get] Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch likes'
    })
  }
})
