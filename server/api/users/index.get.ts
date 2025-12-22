import { defineEventHandler, getQuery, createError } from 'h3'
import { getCollection } from '../../utils/firestore'
import type { FirestoreUser } from '../../../app/types/firestore.types'
import type { Query, CollectionReference } from 'firebase-admin/firestore'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const usersCollection = getCollection('users')

  // Строим запрос
  let firestoreQuery: Query | CollectionReference = usersCollection.orderBy('created_at', 'desc')

  // Пагинация
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 100

  if (page > 1 && query.startAfter) {
    const startAfterDoc = await usersCollection.doc(query.startAfter as string).get()
    if (startAfterDoc.exists) {
      firestoreQuery = firestoreQuery.startAfter(startAfterDoc)
    }
  }

  firestoreQuery = firestoreQuery.limit(limit)

  try {
    const snapshot = await firestoreQuery.get()
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as FirestoreUser[]

    // Для Firestore точный подсчет требует отдельного запроса
    // Возвращаем приблизительное значение на основе наличия следующей страницы
    const hasNextPage = snapshot.docs.length === limit
    const total = hasNextPage ? (page * limit) + 1 : (page - 1) * limit + users.length

    const lastDoc = snapshot.docs[snapshot.docs.length - 1]
    const nextCursor = snapshot.docs.length === limit && lastDoc
      ? lastDoc.id
      : null

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        nextCursor
      }
    }
  } catch (error) {
    console.error('[users/index.get] Database error:', error)
    throw createError({
      statusCode: 500,
      message: 'Failed to fetch users'
    })
  }
})
