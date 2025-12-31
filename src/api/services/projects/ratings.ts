import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  runTransaction,
  Timestamp,
  where,
} from 'firebase/firestore'

import { firebaseApp } from '@/config/firebase'

import type { ICreateRating, IRating } from './types'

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
 * Очищает данные оценки от несериализуемых объектов Firestore
 */
function sanitizeRatingData(ratingData: any, docId: string): IRating {
  return {
    id: docId,
    project_id: ratingData.project_id || '',
    user_id: ratingData.user_id || '',
    score: typeof ratingData.score === 'number' ? ratingData.score : 1,
    created_at: convertTimestampToDate(ratingData.created_at),
  }
}

/**
 * Получить оценку пользователя для проекта
 */
async function getUserRating(projectId: string, userId: string): Promise<IRating | null> {
  const ratingsCollection = collection(db, `projects/${projectId}/ratings`)
  const q = query(ratingsCollection, where('user_id', '==', userId))
  const querySnapshot = await getDocs(q)

  if (querySnapshot.empty)
    return null

  const ratingDoc = querySnapshot.docs[0]
  if (!ratingDoc) {
    return null
  }

  const ratingData = ratingDoc.data()
  return sanitizeRatingData(ratingData, ratingDoc.id)
}

/**
 * Создать оценку для проекта
 * Использует транзакцию для атомарного обновления счетчиков проекта
 */
async function createRating(projectId: string, userId: string): Promise<IRating> {
  const projectRef = doc(db, 'projects', projectId)
  const ratingsCollection = collection(db, `projects/${projectId}/ratings`)

  // Используем userId как document ID для гарантии уникальности
  const ratingRef = doc(ratingsCollection, userId)

  return await runTransaction(db, async (transaction) => {
    // Проверяем, что проект существует
    const projectDoc = await transaction.get(projectRef)
    if (!projectDoc.exists()) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    const projectData = projectDoc.data()
    const ownerId = projectData.owner_id as string

    // Проверяем, что пользователь не является владельцем проекта
    if (ownerId === userId) {
      throw new Error('Cannot rate own project')
    }

    // Проверяем, что оценка еще не существует
    const existingRating = await transaction.get(ratingRef)
    if (existingRating.exists()) {
      throw new Error('Rating already exists')
    }

    // Создаем оценку
    const ratingData: ICreateRating = {
      project_id: projectId,
      user_id: userId,
      score: 1,
      created_at: Timestamp.now(),
    }

    transaction.set(ratingRef, ratingData)

    // Обновляем счетчики проекта
    const currentScoreCount = (projectData.score_count as number) || 0
    const newScoreCount = currentScoreCount + 1

    // Рейтинг = количество оценок (как счетчик лайков)
    const newScoreAvg = newScoreCount

    transaction.update(projectRef, {
      score_count: newScoreCount,
      score_avg: newScoreAvg,
    })

    return sanitizeRatingData(ratingData, userId)
  })
}

/**
 * Удалить оценку пользователя для проекта
 * Использует транзакцию для атомарного обновления счетчиков проекта
 */
async function deleteRating(projectId: string, userId: string): Promise<void> {
  const projectRef = doc(db, 'projects', projectId)
  const ratingRef = doc(db, `projects/${projectId}/ratings`, userId)

  return await runTransaction(db, async (transaction) => {
    // Проверяем, что проект существует
    const projectDoc = await transaction.get(projectRef)
    if (!projectDoc.exists()) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    // Проверяем, что оценка существует
    const ratingDoc = await transaction.get(ratingRef)
    if (!ratingDoc.exists()) {
      throw new Error('Rating not found')
    }

    const ratingData = ratingDoc.data()
    if (!ratingData) {
      throw new Error('Rating data not found')
    }

    // Удаляем оценку
    transaction.delete(ratingRef)

    // Обновляем счетчики проекта
    const projectData = projectDoc.data()
    const currentScoreCount = (projectData.score_count as number) || 0

    if (currentScoreCount <= 1) {
      // Если это последняя оценка, сбрасываем счетчики
      transaction.update(projectRef, {
        score_count: 0,
        score_avg: 0,
      })
    }
    else {
      // Рейтинг = количество оценок (как счетчик лайков)
      const newScoreCount = currentScoreCount - 1
      const newScoreAvg = newScoreCount

      transaction.update(projectRef, {
        score_count: newScoreCount,
        score_avg: newScoreAvg,
      })
    }
  })
}

const Ratings = {
  getUserRating,
  createRating,
  deleteRating,
}

export default Ratings
