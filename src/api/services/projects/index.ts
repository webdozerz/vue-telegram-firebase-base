import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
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

const Projects = {
  async getAllProjects(): Promise<IProject[]> {
    const q = query(projectsCollection, orderBy('created_at', 'desc'))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((docSnapshot) => {
      const projectData = docSnapshot.data()
      // Преобразуем Timestamp в Date для сериализации в JSON
      const createdAt = projectData.created_at
        ? (projectData.created_at instanceof Timestamp
            ? projectData.created_at.toDate()
            : projectData.created_at instanceof Date
              ? projectData.created_at
              : new Date())
        : new Date()

      return {
        id: docSnapshot.id,
        ...projectData,
        created_at: createdAt,
      }
    }) as IProject[]
  },

  async getUserProjects(ownerId: string): Promise<IProject[]> {
    const q = query(projectsCollection, where('owner_id', '==', ownerId))
    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map((docSnapshot) => {
      const projectData = docSnapshot.data()
      // Преобразуем Timestamp в Date для сериализации в JSON
      const createdAt = projectData.created_at
        ? (projectData.created_at instanceof Timestamp
            ? projectData.created_at.toDate()
            : projectData.created_at instanceof Date
              ? projectData.created_at
              : new Date())
        : new Date()

      return {
        id: docSnapshot.id,
        ...projectData,
        created_at: createdAt,
      }
    }) as IProject[]
  },

  async getProjectById(id: string): Promise<IProject | null> {
    const projectRef = doc(projectsCollection, id)
    const docSnapshot = await getDoc(projectRef)
    if (!docSnapshot.exists()) {
      return null
    }
    const projectData = docSnapshot.data()
    // Преобразуем Timestamp в Date для сериализации в JSON
    const createdAt = projectData.created_at
      ? (projectData.created_at instanceof Timestamp
          ? projectData.created_at.toDate()
          : projectData.created_at instanceof Date
            ? projectData.created_at
            : new Date())
      : new Date()

    return {
      id: docSnapshot.id,
      ...projectData,
      created_at: createdAt,
    } as IProject
  },

  async createProject(data: ICreateProject): Promise<IProject> {
    console.log('[Projects] 📤 Firestore: начало создания проекта:', {
      title: data.title,
      owner_id: data.owner_id,
      tagsCount: data.tags?.length || 0,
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
      // Преобразуем Timestamp в Date для сериализации в JSON
      const createdAt = snapshotData?.created_at
        ? (snapshotData.created_at instanceof Timestamp
            ? snapshotData.created_at.toDate()
            : snapshotData.created_at instanceof Date
              ? snapshotData.created_at
              : new Date())
        : new Date()

      const createdProject = {
        id: docSnapshot.id,
        ...snapshotData,
        created_at: createdAt,
      } as IProject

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
    // Преобразуем Timestamp в Date для сериализации в JSON
    const createdAt = projectData?.created_at
      ? (projectData.created_at instanceof Timestamp
          ? projectData.created_at.toDate()
          : projectData.created_at instanceof Date
            ? projectData.created_at
            : new Date())
      : new Date()

    return {
      id: docSnapshot.id,
      ...projectData,
      created_at: createdAt,
    } as IProject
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
