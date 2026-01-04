import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  startAfter,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { Users } from '@/api/services'
import { firebaseApp } from '@/config/firebase'

import type { IComment, ICreateComment, IPaginatedResponse, IPaginationParams } from './types'

const db = getFirestore(firebaseApp)

/**
 * Преобразует Timestamp в Date для сериализации в JSON
 */
function convertTimestampToDate(timestamp: Timestamp | Date | any): Date {
  if (!timestamp)
    return new Date()
  if (timestamp instanceof Timestamp)
    return timestamp.toDate()
  if (timestamp instanceof Date)
    return timestamp
  return new Date()
}

/**
 * Очищает данные комментария от несериализуемых объектов Firestore
 */
function sanitizeCommentData(commentData: any, docId: string): IComment {
  return {
    id: docId,
    project_id: commentData.project_id || '',
    user_id: commentData.user_id || '',
    content: commentData.content || '',
    parent_id: commentData.parent_id ?? null,
    created_at: convertTimestampToDate(commentData.created_at),
    updated_at: convertTimestampToDate(commentData.updated_at),
    likes_count: typeof commentData.likes_count === 'number' ? commentData.likes_count : 0,
    replies_count: typeof commentData.replies_count === 'number' ? commentData.replies_count : 0,
    user_display_name: commentData.user_display_name || '',
    user_avatar_url: commentData.user_avatar_url ?? null,
    user_username: commentData.user_username ?? null,
  }
}

/**
 * Получить данные пользователя для денормализации комментария
 */
async function getUserDataForComment(userId: string): Promise<{ display_name: string, avatar_url?: string | null, username?: string | null }> {
  try {
    const user = await Users.getUserById(userId)
    if (user) {
      return {
        display_name: user.display_name || user.username || 'Unknown',
        avatar_url: user.avatar_url ?? null,
        username: user.username ?? null,
      }
    }
  }
  catch (error) {
    console.error('[Comments] Ошибка при получении данных пользователя:', error)
  }
  return {
    display_name: 'Unknown',
    avatar_url: null,
    username: null,
  }
}

/**
 * Получить комментарии проекта с пагинацией
 */
async function getComments(
  projectId: string,
  params: IPaginationParams = {},
): Promise<IPaginatedResponse<IComment>> {
  console.log('[Comments.getComments] 🔄 Начало получения комментариев:', {
    projectId,
    limit: params.limit,
    startAfter: params.startAfter ? 'exists' : 'null',
  })

  try {
    const pageLimit = params.limit || 20
    const commentsCollection = collection(db, `projects/${projectId}/comments`)

    const queryConstraints: any[] = [
      where('parent_id', '==', null), // Только корневые комментарии
      orderBy('created_at', 'desc'),
      limit(pageLimit + 1), // Загружаем на 1 больше для проверки наличия следующей страницы
    ]

    if (params.startAfter) {
      queryConstraints.push(startAfter(params.startAfter))
    }

    console.log('[Comments.getComments] 📋 Выполнение запроса к Firestore:', {
      projectId,
      collectionPath: `projects/${projectId}/comments`,
      constraintsCount: queryConstraints.length,
    })

    const q = query(commentsCollection, ...queryConstraints)
    const querySnapshot = await getDocs(q)
    const docs = querySnapshot.docs
    const hasMore = docs.length > pageLimit

    console.log('[Comments.getComments] 📊 Результаты запроса:', {
      projectId,
      totalDocs: docs.length,
      pageLimit,
      hasMore,
    })

    const comments = (hasMore ? docs.slice(0, pageLimit) : docs).map((docSnapshot) => {
      const commentData = docSnapshot.data()
      return sanitizeCommentData(commentData, docSnapshot.id)
    }) as IComment[]

    console.log('[Comments.getComments] ✅ Комментарии успешно обработаны:', {
      projectId,
      commentsCount: comments.length,
      hasMore,
    })

    return {
      data: comments,
      lastDoc: hasMore ? docs[pageLimit - 1]! : null,
      hasMore,
    }
  }
  catch (error) {
    console.error('[Comments.getComments] ❌ Ошибка при получении комментариев:', {
      projectId,
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    throw error
  }
}

/**
 * Получить ответы на комментарий
 */
async function getCommentReplies(projectId: string, parentId: string): Promise<IComment[]> {
  console.log('[Comments.getCommentReplies] 🔄 Начало получения ответов:', {
    projectId,
    parentId,
  })

  try {
    const commentsCollection = collection(db, `projects/${projectId}/comments`)
    const q = query(
      commentsCollection,
      where('parent_id', '==', parentId),
      orderBy('created_at', 'asc'),
    )

    console.log('[Comments.getCommentReplies] 📋 Выполнение запроса к Firestore:', {
      projectId,
      parentId,
      collectionPath: `projects/${projectId}/comments`,
    })

    const querySnapshot = await getDocs(q)
    const replies = querySnapshot.docs.map((docSnapshot) => {
      const commentData = docSnapshot.data()
      return sanitizeCommentData(commentData, docSnapshot.id)
    }) as IComment[]

    console.log('[Comments.getCommentReplies] ✅ Ответы успешно получены:', {
      projectId,
      parentId,
      repliesCount: replies.length,
    })

    return replies
  }
  catch (error) {
    console.error('[Comments.getCommentReplies] ❌ Ошибка при получении ответов:', {
      projectId,
      parentId,
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    throw error
  }
}

/**
 * Создать комментарий
 * Использует транзакцию для атомарного обновления счетчиков
 */
async function createComment(
  projectId: string,
  userId: string,
  content: string,
  parentId?: string | null,
): Promise<IComment> {
  const projectRef = doc(db, 'projects', projectId)
  const commentsCollection = collection(db, `projects/${projectId}/comments`)

  // Получаем данные пользователя для денормализации
  const userData = await getUserDataForComment(userId)

  return await runTransaction(db, async (transaction) => {
    // ВСЕ ЧТЕНИЯ ДОЛЖНЫ БЫТЬ ВЫПОЛНЕНЫ ДО ВСЕХ ЗАПИСЕЙ

    // Проверяем, что проект существует
    const projectDoc = await transaction.get(projectRef)
    if (!projectDoc.exists()) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    // Если это ответ на комментарий, читаем родительский комментарий ДО всех записей
    let parentCommentDoc = null
    if (parentId) {
      const parentCommentRef = doc(db, `projects/${projectId}/comments`, parentId)
      parentCommentDoc = await transaction.get(parentCommentRef)
      if (!parentCommentDoc.exists()) {
        throw new Error(`Parent comment with id ${parentId} not found`)
      }
    }

    // Теперь выполняем все записи
    const now = Timestamp.now()
    const commentData: ICreateComment = {
      project_id: projectId,
      user_id: userId,
      content: content.trim(),
      parent_id: parentId ?? null,
      created_at: now,
      updated_at: now,
      likes_count: 0,
      replies_count: 0,
      user_display_name: userData.display_name,
      user_avatar_url: userData.avatar_url ?? null,
      user_username: userData.username ?? null,
    }

    // Создаем комментарий
    const commentRef = doc(commentsCollection)
    transaction.set(commentRef, commentData)

    // Обновляем счетчик комментариев в проекте
    transaction.update(projectRef, {
      comments_count: increment(1),
    })

    // Если это ответ на комментарий, обновляем счетчик ответов у родителя
    if (parentId && parentCommentDoc) {
      const parentCommentRef = doc(db, `projects/${projectId}/comments`, parentId)
      transaction.update(parentCommentRef, {
        replies_count: increment(1),
      })
    }

    return sanitizeCommentData(commentData, commentRef.id)
  })
}

/**
 * Обновить комментарий
 */
async function updateComment(
  projectId: string,
  commentId: string,
  content: string,
): Promise<IComment> {
  const commentRef = doc(db, `projects/${projectId}/comments`, commentId)

  await updateDoc(commentRef, {
    content: content.trim(),
    updated_at: Timestamp.now(),
  } as any)

  const commentDoc = await getDoc(commentRef)
  if (!commentDoc.exists()) {
    throw new Error('Comment not found')
  }

  const commentData = commentDoc.data()
  return sanitizeCommentData(commentData, commentDoc.id)
}

/**
 * Удалить комментарий
 * Использует транзакцию для атомарного обновления счетчиков
 * Примечание: Вложенные комментарии не удаляются автоматически, они остаются как "сироты"
 * Для полного удаления нужно сначала удалить все ответы отдельно
 */
async function deleteComment(projectId: string, commentId: string): Promise<void> {
  const projectRef = doc(db, 'projects', projectId)
  const commentRef = doc(db, `projects/${projectId}/comments`, commentId)

  // Сначала получаем комментарий вне транзакции для получения repliesCount
  const commentDoc = await getDoc(commentRef)
  if (!commentDoc.exists()) {
    throw new Error('Comment not found')
  }

  const commentData = commentDoc.data()
  const parentId = commentData.parent_id as string | null | undefined

  return await runTransaction(db, async (transaction) => {
    // ВСЕ ЧТЕНИЯ ДОЛЖНЫ БЫТЬ ВЫПОЛНЕНЫ ДО ВСЕХ ЗАПИСЕЙ

    // Проверяем, что проект существует
    const projectDoc = await transaction.get(projectRef)
    if (!projectDoc.exists()) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    // Проверяем, что комментарий все еще существует
    const commentDocInTransaction = await transaction.get(commentRef)
    if (!commentDocInTransaction.exists()) {
      throw new Error('Comment not found')
    }

    // Если это ответ на комментарий, читаем родительский комментарий ДО всех записей
    let parentCommentDoc = null
    if (parentId) {
      const parentCommentRef = doc(db, `projects/${projectId}/comments`, parentId)
      parentCommentDoc = await transaction.get(parentCommentRef)
    }

    // Теперь выполняем все записи
    // Удаляем сам комментарий
    transaction.delete(commentRef)

    // Обновляем счетчик комментариев в проекте
    // Учитываем только сам комментарий, ответы остаются (их можно удалить отдельно)
    transaction.update(projectRef, {
      comments_count: increment(-1),
    })

    // Если это ответ на комментарий, уменьшаем счетчик ответов у родителя
    if (parentId && parentCommentDoc?.exists()) {
      const parentCommentRef = doc(db, `projects/${projectId}/comments`, parentId)
      const currentRepliesCount = (parentCommentDoc.data().replies_count as number) || 0
      if (currentRepliesCount > 0) {
        transaction.update(parentCommentRef, {
          replies_count: increment(-1),
        })
      }
    }
  })
}

const Comments = {
  getComments,
  getCommentReplies,
  createComment,
  updateComment,
  deleteComment,
}

export default Comments
