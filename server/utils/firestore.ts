import { getFirestoreAdmin } from './firebase'
import type { DocumentReference, Query } from 'firebase-admin/firestore'

/**
 * Утилиты для работы с Firestore коллекциями на сервере
 */

export interface PaginationOptions {
  page?: number
  limit?: number
  startAfter?: string | null
}

export interface PaginationResult<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    nextCursor: string | null
  }
}

/**
 * Получает коллекцию Firestore
 */
export function getCollection(collectionName: string) {
  const db = getFirestoreAdmin()
  return db.collection(collectionName)
}

/**
 * Получает документ из коллекции
 */
export async function getDocument<T>(collectionName: string, docId: string): Promise<T | null> {
  const docRef = getCollection(collectionName).doc(docId)
  const doc = await docRef.get()

  if (!doc.exists) {
    return null
  }

  return {
    id: doc.id,
    ...doc.data()
  } as T
}

/**
 * Получает документы из коллекции с пагинацией
 */
export async function getDocuments<T>(
  collectionName: string,
  queryFn?: (query: Query) => Query,
  options: PaginationOptions = {}
): Promise<PaginationResult<T>> {
  const { page = 1, limit = 20, startAfter = null } = options
  const collection = getCollection(collectionName)

  let query: Query = collection

  // Применяем пользовательскую функцию запроса
  if (queryFn) {
    query = queryFn(query)
  }

  // Применяем пагинацию
  if (startAfter) {
    const startAfterDoc = await collection.doc(startAfter).get()
    if (startAfterDoc.exists) {
      query = query.startAfter(startAfterDoc)
    }
  }

  query = query.limit(limit)

  const snapshot = await query.get()
  const data = snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as T[]

  // Для Firestore точный подсчет всех документов требует отдельного запроса
  // В целях производительности возвращаем приблизительное значение
  // Если есть следующая страница, значит total больше текущего количества
  const hasNextPage = snapshot.docs.length === limit
  const total = hasNextPage ? (page * limit) + 1 : (page - 1) * limit + data.length

  const lastDoc = snapshot.docs[snapshot.docs.length - 1]
  const nextCursor = snapshot.docs.length === limit && lastDoc
    ? lastDoc.id
    : null

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      nextCursor
    }
  }
}

/**
 * Создает документ в коллекции
 */
export async function createDocument<T extends Record<string, unknown>>(
  collectionName: string,
  data: Omit<T, 'id'>
): Promise<T & { id: string }> {
  const collection = getCollection(collectionName)
  const docRef = await collection.add({
    ...data,
    created_at: new Date().toISOString()
  })

  const doc = await docRef.get()
  return {
    id: doc.id,
    ...doc.data()
  } as T & { id: string }
}

/**
 * Обновляет документ в коллекции
 */
export async function updateDocument<T extends Record<string, unknown>>(
  collectionName: string,
  docId: string,
  data: Partial<T>
): Promise<T & { id: string }> {
  const docRef = getCollection(collectionName).doc(docId)
  await docRef.update({
    ...data,
    updated_at: new Date().toISOString()
  })

  const doc = await docRef.get()
  return {
    id: doc.id,
    ...doc.data()
  } as T & { id: string }
}

/**
 * Удаляет документ из коллекции
 */
export async function deleteDocument(collectionName: string, docId: string): Promise<boolean> {
  try {
    await getCollection(collectionName).doc(docId).delete()
    return true
  } catch (error) {
    console.error(`Error deleting document ${docId} from ${collectionName}:`, error)
    return false
  }
}

/**
 * Загружает связанный документ по reference
 */
export async function loadReference<T>(ref: DocumentReference): Promise<T | null> {
  const doc = await ref.get()
  if (!doc.exists) {
    return null
  }

  return {
    id: doc.id,
    ...doc.data()
  } as T
}

/**
 * Загружает связанные документы по массиву references
 */
export async function loadReferences<T>(refs: DocumentReference[]): Promise<(T | null)[]> {
  if (refs.length === 0) {
    return []
  }

  const docs = await Promise.all(refs.map(ref => ref.get()))
  return docs.map((doc) => {
    if (!doc.exists) {
      return null
    }
    return {
      id: doc.id,
      ...doc.data()
    } as T
  })
}

/**
 * Создает reference на документ
 */
export function createReference(collectionName: string, docId: string): DocumentReference {
  return getCollection(collectionName).doc(docId)
}
