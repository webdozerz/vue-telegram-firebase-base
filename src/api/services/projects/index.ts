import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import Users from '@/api/services/users'
import { firebaseApp } from '@/config/firebase'

import type { ICreateProject, IProject, IUpdateProject } from './types'

const db = getFirestore(firebaseApp)
const projectsCollection = collection(db, 'projects')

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
 * Очищает данные проекта от несериализуемых объектов Firestore
 * и явно извлекает только необходимые поля
 */
function sanitizeProjectData(projectData: any, docId: string): IProject {
  return {
    id: docId,
    title: projectData.title || '',
    description: projectData.description || '',
    language: projectData.language || '',
    demo_url: projectData.demo_url ?? null,
    repo_url: projectData.repo_url ?? null,
    score_avg: typeof projectData.score_avg === 'number' ? projectData.score_avg : 0,
    score_count: typeof projectData.score_count === 'number' ? projectData.score_count : 0,
    owner_id: projectData.owner_id || '',
    created_at: convertTimestampToDate(projectData.created_at),
  }
}

const Projects = {
  async getAllProjects(): Promise<IProject[]> {
    const q = query(
      projectsCollection,
      orderBy('created_at', 'desc'),
      limit(10),
    )
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((docSnapshot) => {
      const projectData = docSnapshot.data()
      // Используем sanitizeProjectData для явного извлечения полей без несериализуемых объектов
      return sanitizeProjectData(projectData, docSnapshot.id)
    }) as IProject[]
  },

  async getTopProjectsByRating(): Promise<IProject[]> {
    // Получаем проекты с сортировкой по рейтингу
    // Используем только orderBy по score_avg, чтобы избежать необходимости в составном индексе
    const q = query(
      projectsCollection,
      orderBy('score_avg', 'desc'),
      limit(50), // Получаем больше записей, чтобы отфильтровать те, у которых нет оценок
    )
    const querySnapshot = await getDocs(q)
    const projects = querySnapshot.docs
      .map((docSnapshot) => {
        const projectData = docSnapshot.data()
        return sanitizeProjectData(projectData, docSnapshot.id)
      })
      .filter(project => project.score_count > 0) // Фильтруем проекты с оценками
      .slice(0, 10) // Берем только топ-10

    // Дополнительная сортировка: сначала по score_avg, затем по score_count
    return projects.sort((a, b) => {
      if (b.score_avg !== a.score_avg) {
        return b.score_avg - a.score_avg
      }
      return b.score_count - a.score_count
    })
  },

  async getUserProjects(ownerId: string): Promise<IProject[]> {
    const q = query(projectsCollection, where('owner_id', '==', ownerId))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((docSnapshot) => {
      const projectData = docSnapshot.data()
      // Используем sanitizeProjectData для явного извлечения полей без несериализуемых объектов
      return sanitizeProjectData(projectData, docSnapshot.id)
    }) as IProject[]
  },

  async getProjectById(id: string): Promise<IProject | null> {
    const projectRef = doc(projectsCollection, id)
    const docSnapshot = await getDoc(projectRef)
    if (!docSnapshot.exists()) {
      return null
    }
    const projectData = docSnapshot.data()
    // Используем sanitizeProjectData для явного извлечения полей без несериализуемых объектов
    return sanitizeProjectData(projectData, docSnapshot.id)
  },

  async createProject(data: ICreateProject): Promise<IProject> {
    console.log('[Projects] 📤 Firestore: начало создания проекта:', {
      title: data.title,
      owner_id: data.owner_id,
      hasDemoUrl: !!data.demo_url,
      hasRepoUrl: !!data.repo_url,
    })

    try {
      const projectData = {
        ...data,
        created_at: Timestamp.now(),
        score_avg: 0,
        score_count: 0,
      }

      console.log('[Projects] 📋 Firestore: данные для записи:', {
        ...projectData,
        created_at: 'Timestamp.now()',
      })

      const docRef = await addDoc(projectsCollection, projectData)
      console.log('[Projects] ✅ Firestore: документ создан с ID:', docRef.id)

      const docSnapshot = await getDoc(docRef)
      const snapshotData = docSnapshot.data()
      // Используем sanitizeProjectData для явного извлечения полей без несериализуемых объектов
      const createdProject = sanitizeProjectData(snapshotData, docSnapshot.id)

      console.log('[Projects] ✅ Firestore: проект успешно создан:', {
        id: createdProject.id,
        title: createdProject.title,
        owner_id: createdProject.owner_id,
      })

      // Обновляем счетчик проектов пользователя
      try {
        await Users.incrementProjectsCount(data.owner_id, 1)
        console.log('[Projects] ✅ Счетчик проектов обновлен для пользователя:', data.owner_id)
      }
      catch (counterError: any) {
        // Логируем ошибку, но не блокируем создание проекта
        console.error('[Projects] ⚠️ Ошибка при обновлении счетчика проектов:', {
          error: counterError,
          errorCode: counterError?.code,
          errorMessage: counterError?.message,
          ownerId: data.owner_id,
        })
      }

      return createdProject
    }
    catch (error: any) {
      console.error('[Projects] ❌ Firestore: ошибка при создании проекта:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        errorName: error?.name,
        errorStack: error?.stack,
        data,
        collectionPath: projectsCollection.path,
      })
      throw error // Re-throw для обработки в mutation
    }
  },

  async updateProject(id: string, data: IUpdateProject): Promise<IProject> {
    const projectRef = doc(projectsCollection, id)
    await updateDoc(projectRef, data as any)
    const docSnapshot = await getDoc(projectRef)
    const projectData = docSnapshot.data()
    // Используем sanitizeProjectData для явного извлечения полей без несериализуемых объектов
    return sanitizeProjectData(projectData, docSnapshot.id)
  },

  async deleteProject(id: string): Promise<void> {
    const projectRef = doc(projectsCollection, id)

    // Получаем owner_id перед удалением
    const projectSnapshot = await getDoc(projectRef)
    if (!projectSnapshot.exists()) {
      throw new Error(`Project with id ${id} not found`)
    }

    const ownerId = projectSnapshot.data().owner_id as string

    // Удаляем проект
    await deleteDoc(projectRef)

    // Обновляем счетчик проектов пользователя
    try {
      await Users.incrementProjectsCount(ownerId, -1)
      console.log('[Projects] ✅ Счетчик проектов обновлен для пользователя:', ownerId)
    }
    catch (counterError: any) {
      // Логируем ошибку, но не блокируем удаление проекта
      console.error('[Projects] ⚠️ Ошибка при обновлении счетчика проектов:', {
        error: counterError,
        errorCode: counterError?.code,
        errorMessage: counterError?.message,
        ownerId,
      })
    }
  },
}

export default Projects
