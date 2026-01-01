import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  setDoc,
  Timestamp,
} from 'firebase/firestore'

import Projects from '@/api/services/projects'
import type { IProject } from '@/api/services/projects/types'
import { firebaseApp } from '@/config/firebase'

const db = getFirestore(firebaseApp)

/**
 * Получить список избранных проектов пользователя
 */
async function getUserFavorites(userId: string): Promise<IProject[]> {
  const favoritesCollection = collection(db, `users/${userId}/favorites`)
  const querySnapshot = await getDocs(favoritesCollection)
  const projectIds = querySnapshot.docs.map(doc => doc.id)

  if (projectIds.length === 0) {
    return []
  }

  // Получаем данные проектов
  const projects = await Promise.all(
    projectIds.map(async (projectId) => {
      const project = await Projects.getProjectById(projectId)
      return project
    }),
  )

  return projects.filter((project): project is IProject => project !== null)
}

/**
 * Проверить, находится ли проект в избранном
 */
async function isFavorite(userId: string, projectId: string): Promise<boolean> {
  const favoriteRef = doc(db, `users/${userId}/favorites`, projectId)
  const favoriteDoc = await getDoc(favoriteRef)
  return favoriteDoc.exists()
}

/**
 * Добавить проект в избранное
 */
async function addFavorite(userId: string, projectId: string): Promise<void> {
  const favoriteRef = doc(db, `users/${userId}/favorites`, projectId)
  const favoriteDoc = await getDoc(favoriteRef)

  if (favoriteDoc.exists()) {
    return // Уже в избранном
  }

  // Проверяем, что проект существует
  const project = await Projects.getProjectById(projectId)
  if (!project) {
    throw new Error(`Project with id ${projectId} not found`)
  }

  await setDoc(favoriteRef, {
    project_id: projectId,
    added_at: Timestamp.now(),
  })
}

/**
 * Удалить проект из избранного
 */
async function removeFavorite(userId: string, projectId: string): Promise<void> {
  const favoriteRef = doc(db, `users/${userId}/favorites`, projectId)
  await deleteDoc(favoriteRef)
}

const Favorites = {
  getUserFavorites,
  isFavorite,
  addFavorite,
  removeFavorite,
}

export default Favorites
