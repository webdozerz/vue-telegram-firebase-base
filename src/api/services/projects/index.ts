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
  startAfter,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import Users from '@/api/services/users'
import { firebaseApp } from '@/config/firebase'

import type {
  ICreateProject,
  IPaginatedResponse,
  IPaginationParams,
  IProject,
  ISearchFilters,
  IUpdateProject,
  TSortDirection,
  TSortOrder,
} from './types'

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
    owner_id: projectData.owner_id ?? null,
    added_by_system: projectData.added_by_system === true,
    comments_disabled: projectData.comments_disabled === true,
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
    // Используем orderBy по score_count (рейтинг = количество оценок)
    const q = query(
      projectsCollection,
      orderBy('score_count', 'desc'),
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

    // Сортировка по score_count (рейтинг = количество оценок)
    return projects.sort((a, b) => {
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

      // Обновляем счетчик проектов пользователя только если есть владелец
      if (data.owner_id) {
        try {
          await Users.incrementProjectsCount(data.owner_id, 1, data.telegramUserData)
          console.log('[Projects] ✅ Счетчик проектов обновлен для пользователя:', {
            ownerId: data.owner_id,
            hasTelegramUserData: !!data.telegramUserData,
          })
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
      }
      else {
        console.log('[Projects] ℹ️ Проект создан без владельца (системный проект), счетчик не обновляется')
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

  /**
   * Обновляет владельца проекта (для админ-панели)
   * Используется для подтверждения авторства системных проектов
   */
  async updateProjectOwner(projectId: string, ownerId: string): Promise<IProject> {
    console.log('[Projects] 🔄 updateProjectOwner: начало обновления владельца:', {
      projectId,
      ownerId,
    })

    try {
      const projectRef = doc(projectsCollection, projectId)
      const projectSnapshot = await getDoc(projectRef)

      if (!projectSnapshot.exists()) {
        throw new Error(`Project with id ${projectId} not found`)
      }

      const projectData = projectSnapshot.data()
      const oldOwnerId = projectData.owner_id as string | null

      // Обновляем проект: устанавливаем owner_id и снимаем флаг added_by_system
      await updateDoc(projectRef, {
        owner_id: ownerId,
        added_by_system: false,
      } as any)

      console.log('[Projects] ✅ updateProjectOwner: проект обновлен:', {
        projectId,
        oldOwnerId,
        newOwnerId: ownerId,
      })

      // Если был старый владелец, уменьшаем его счетчик
      if (oldOwnerId) {
        try {
          await Users.incrementProjectsCount(oldOwnerId, -1)
          console.log('[Projects] ✅ updateProjectOwner: счетчик старого владельца уменьшен:', oldOwnerId)
        }
        catch (counterError: any) {
          console.error('[Projects] ⚠️ updateProjectOwner: ошибка при обновлении счетчика старого владельца:', {
            error: counterError,
            ownerId: oldOwnerId,
          })
        }
      }

      // Увеличиваем счетчик нового владельца
      try {
        await Users.incrementProjectsCount(ownerId, 1)
        console.log('[Projects] ✅ updateProjectOwner: счетчик нового владельца увеличен:', ownerId)
      }
      catch (counterError: any) {
        console.error('[Projects] ⚠️ updateProjectOwner: ошибка при обновлении счетчика нового владельца:', {
          error: counterError,
          ownerId,
        })
      }

      // Возвращаем обновленный проект
      const updatedSnapshot = await getDoc(projectRef)
      const updatedData = updatedSnapshot.data()
      return sanitizeProjectData(updatedData, updatedSnapshot.id)
    }
    catch (error: any) {
      console.error('[Projects] ❌ updateProjectOwner: ошибка при обновлении владельца:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        projectId,
        ownerId,
      })
      throw error
    }
  },

  async deleteProject(id: string): Promise<void> {
    const projectRef = doc(projectsCollection, id)

    // Получаем owner_id перед удалением
    const projectSnapshot = await getDoc(projectRef)
    if (!projectSnapshot.exists()) {
      throw new Error(`Project with id ${id} not found`)
    }

    const ownerId = projectSnapshot.data().owner_id as string | null

    // Удаляем проект
    await deleteDoc(projectRef)

    // Обновляем счетчик проектов пользователя только если есть владелец
    if (ownerId) {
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
    }
    else {
      console.log('[Projects] ℹ️ Проект удален без владельца (системный проект), счетчик не обновляется')
    }
  },

  async searchProjects(filters: ISearchFilters): Promise<IProject[]> {
    const queryConstraints: any[] = []

    // Фильтр по минимальному рейтингу (рейтинг = количество оценок)
    if (filters.minRating !== undefined && filters.minRating > 0) {
      queryConstraints.push(where('score_count', '>=', filters.minRating))
    }

    // Фильтр по языкам программирования
    // Firestore ограничивает оператор 'in' до 10 элементов
    if (filters.languages && filters.languages.length > 0) {
      const languagesToSearch = filters.languages.slice(0, 10)
      queryConstraints.push(where('language', 'in', languagesToSearch))
    }

    // Если нет фильтров, возвращаем все проекты (с ограничением)
    if (queryConstraints.length === 0) {
      const q = query(
        projectsCollection,
        orderBy('created_at', 'desc'),
        limit(100),
      )
      const querySnapshot = await getDocs(q)
      return querySnapshot.docs.map((docSnapshot) => {
        const projectData = docSnapshot.data()
        return sanitizeProjectData(projectData, docSnapshot.id)
      }) as IProject[]
    }

    // Если есть фильтры, но нет сортировки по рейтингу, добавляем сортировку по дате
    // Если есть фильтр по рейтингу, сортируем по рейтингу (количество оценок)
    if (filters.minRating !== undefined && filters.minRating > 0) {
      queryConstraints.push(orderBy('score_count', 'desc'))
    }
    else {
      queryConstraints.push(orderBy('created_at', 'desc'))
    }

    queryConstraints.push(limit(100))

    const q = query(projectsCollection, ...queryConstraints)
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((docSnapshot) => {
      const projectData = docSnapshot.data()
      return sanitizeProjectData(projectData, docSnapshot.id)
    }) as IProject[]
  },

  /**
   * Получить проекты с пагинацией
   */
  async getAllProjectsPaginated(
    params: IPaginationParams = {},
  ): Promise<IPaginatedResponse<IProject>> {
    const pageLimit = params.limit || 10
    const queryConstraints: any[] = [
      orderBy('created_at', 'desc'),
      limit(pageLimit + 1), // Загружаем на 1 больше, чтобы проверить наличие следующей страницы
    ]

    if (params.startAfter) {
      queryConstraints.push(startAfter(params.startAfter))
    }

    const q = query(projectsCollection, ...queryConstraints)
    const querySnapshot = await getDocs(q)
    const docs = querySnapshot.docs
    const hasMore = docs.length > pageLimit
    const projects = (hasMore ? docs.slice(0, pageLimit) : docs).map((docSnapshot) => {
      const projectData = docSnapshot.data()
      return sanitizeProjectData(projectData, docSnapshot.id)
    }) as IProject[]

    return {
      data: projects,
      lastDoc: hasMore ? docs[pageLimit - 1]! : null,
      hasMore,
    }
  },

  /**
   * Получить топ проекты с пагинацией
   */
  async getTopProjectsByRatingPaginated(
    params: IPaginationParams = {},
  ): Promise<IPaginatedResponse<IProject>> {
    const pageLimit = params.limit || 10
    const queryConstraints: any[] = [
      orderBy('score_count', 'desc'),
      limit(pageLimit * 5 + 1), // Загружаем больше для фильтрации проектов без оценок
    ]

    if (params.startAfter) {
      queryConstraints.push(startAfter(params.startAfter))
    }

    const q = query(projectsCollection, ...queryConstraints)
    const querySnapshot = await getDocs(q)
    const docs = querySnapshot.docs
    const filteredDocs = docs.filter((docSnapshot) => {
      const projectData = docSnapshot.data()
      return (projectData.score_count || 0) > 0
    })

    const hasMore = filteredDocs.length > pageLimit
    const projects = (hasMore ? filteredDocs.slice(0, pageLimit) : filteredDocs).map((docSnapshot) => {
      const projectData = docSnapshot.data()
      return sanitizeProjectData(projectData, docSnapshot.id)
    }) as IProject[]

    return {
      data: projects,
      lastDoc: hasMore ? filteredDocs[pageLimit - 1]! : null,
      hasMore,
    }
  },

  /**
   * Поиск проектов с пагинацией и сортировкой
   */
  async searchProjectsPaginated(
    filters: ISearchFilters,
    params: IPaginationParams & { sortBy?: TSortOrder, sortDirection?: TSortDirection } = {},
  ): Promise<IPaginatedResponse<IProject>> {
    const pageLimit = params.limit || 20
    const sortBy = params.sortBy || 'created_at'
    const sortDirection = params.sortDirection || 'desc'
    const queryConstraints: any[] = []

    // Фильтр по минимальному рейтингу
    if (filters.minRating !== undefined && filters.minRating > 0) {
      queryConstraints.push(where('score_count', '>=', filters.minRating))
    }

    // Фильтр по языкам программирования
    if (filters.languages && filters.languages.length > 0) {
      const languagesToSearch = filters.languages.slice(0, 10)
      queryConstraints.push(where('language', 'in', languagesToSearch))
    }

    // Фильтр по дате создания
    if (filters.dateFrom) {
      queryConstraints.push(where('created_at', '>=', Timestamp.fromDate(filters.dateFrom)))
    }
    if (filters.dateTo) {
      queryConstraints.push(where('created_at', '<=', Timestamp.fromDate(filters.dateTo)))
    }

    // Сортировка
    queryConstraints.push(orderBy(sortBy, sortDirection))
    queryConstraints.push(limit(pageLimit + 1))

    if (params.startAfter) {
      queryConstraints.push(startAfter(params.startAfter))
    }

    const q = query(projectsCollection, ...queryConstraints)

    try {
      const querySnapshot = await getDocs(q)
      const docs = querySnapshot.docs
      const hasMore = docs.length > pageLimit
      const projects = (hasMore ? docs.slice(0, pageLimit) : docs).map((docSnapshot) => {
        const projectData = docSnapshot.data()
        return sanitizeProjectData(projectData, docSnapshot.id)
      }) as IProject[]

      return {
        data: projects,
        lastDoc: hasMore ? docs[pageLimit - 1]! : null,
        hasMore,
      }
    }
    catch (error: any) {
      console.error('[Projects] searchProjectsPaginated error:', error)
      console.error('[Projects] Query constraints:', {
        filters,
        sortBy,
        sortDirection,
        minRating: filters.minRating,
      })
      throw error
    }
  },
}

export default Projects
