import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { DefaultAPI } from '@/api/instance'
import { env } from '@/config/env'
import { firebaseApp } from '@/config/firebase'
import type { TelegramWebApps } from '@/types/telegram'

import type { IUser } from './types'

const db = getFirestore(firebaseApp)
const usersCollection = collection(db, 'users')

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
 * Очищает данные пользователя от несериализуемых объектов Firestore
 * и явно извлекает только необходимые поля
 */
function sanitizeUserData(userData: any, docId: string): IUser {
  return {
    id: docId,
    telegram_id: userData.telegram_id || '',
    username: userData.username ?? null,
    display_name: userData.display_name ?? null,
    avatar_url: userData.avatar_url ?? null,
    bio: userData.bio ?? null,
    tech_stack: userData.tech_stack ?? null,
    projects_count: userData.projects_count ?? 0,
    created_at: convertTimestampToDate(userData.created_at),
  }
}

const Users = {
  async getUserById(userId: string): Promise<IUser | null> {
    console.log('[Users] 🔄 getUserById: начало запроса пользователя:', {
      userId,
    })

    try {
      // Сначала пытаемся найти по ID документа
      const userRef = doc(usersCollection, userId)
      let userDocSnapshot = await getDoc(userRef)

      // Если документ не найден по ID, ищем по полю telegram_id
      if (!userDocSnapshot.exists()) {
        console.log('[Users] 🔍 getUserById: документ не найден по ID, ищем по полю telegram_id:', {
          userId,
        })

        const q = query(
          usersCollection,
          where('telegram_id', '==', userId),
        )

        const querySnapshot = await getDocs(q)

        if (!querySnapshot.empty) {
          const foundDoc = querySnapshot.docs[0]!
          userDocSnapshot = foundDoc

          console.log('[Users] ✅ getUserById: пользователь найден по запросу telegram_id:', {
            userId,
            foundDocumentId: foundDoc.id,
            telegramId: foundDoc.data()?.telegram_id,
          })
        }
      }

      if (userDocSnapshot.exists()) {
        const userData = userDocSnapshot.data()
        const sanitizedUser = sanitizeUserData(userData, userDocSnapshot.id)

        console.log('[Users] ✅ getUserById: пользователь найден:', {
          id: sanitizedUser.id,
          telegramId: sanitizedUser.telegram_id,
          displayName: sanitizedUser.display_name || sanitizedUser.username || 'N/A',
        })

        return sanitizedUser
      }

      console.log('[Users] ⚠️ getUserById: пользователь не найден:', {
        userId,
      })

      return null
    }
    catch (error: any) {
      console.error('[Users] ❌ getUserById: ошибка при получении пользователя:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        errorName: error?.name,
        errorStack: error?.stack,
        userId,
      })
      throw error
    }
  },

  async getAllUsers(): Promise<IUser[]> {
    console.log('[Users] 🔄 getAllUsers: начало запроса всех пользователей из Firebase Auth')

    try {
      const endpoint = '/api/get-all-auth-users'
      const fullUrl = env.API_BASE_URL
        ? `${env.API_BASE_URL}${endpoint}`
        : endpoint

      console.log('[Users] 📋 getAllUsers: параметры запроса:', {
        endpoint,
        fullUrl,
        apiBaseUrl: env.API_BASE_URL || '(относительный путь)',
      })

      const response = await DefaultAPI.get<Array<{
        id: string
        created_at: string
        telegram_id: string
        username?: string | null
        display_name?: string | null
        avatar_url?: string | null
        bio?: string | null
        tech_stack?: string[] | null
        projects_count?: number
      }>>(endpoint)

      const apiUsers = response.data || []
      const usersCount = apiUsers.length

      console.log('[Users] 📊 getAllUsers: найдено пользователей из Firebase Auth:', usersCount)

      // Преобразуем данные из API в формат IUser
      const users: IUser[] = apiUsers.map((apiUser) => {
        // Преобразуем строку created_at в Date
        const createdAt = apiUser.created_at
          ? new Date(apiUser.created_at)
          : new Date()

        console.log('[Users] 👤 getAllUsers: пользователь:', {
          id: apiUser.id,
          displayName: apiUser.display_name || apiUser.username || 'N/A',
          projectsCount: apiUser.projects_count ?? 0,
        })

        return {
          id: apiUser.id,
          created_at: createdAt,
          telegram_id: apiUser.telegram_id,
          username: apiUser.username ?? null,
          display_name: apiUser.display_name ?? null,
          avatar_url: apiUser.avatar_url ?? null,
          bio: apiUser.bio ?? null,
          tech_stack: apiUser.tech_stack ?? null,
          projects_count: apiUser.projects_count ?? 0,
        }
      })

      console.log('[Users] ✅ getAllUsers: запрос завершен успешно:', {
        totalUsers: users.length,
        usersWithProjects: users.filter(u => (u.projects_count ?? 0) > 0).length,
        projectsCounts: users.map(u => ({
          id: u.id,
          count: u.projects_count ?? 0,
        })),
      })

      return users
    }
    catch (error: any) {
      console.error('[Users] ❌ getAllUsers: ошибка при получении пользователей:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        errorName: error?.name,
        errorStack: error?.stack,
        errorResponse: error?.response
          ? {
              status: error.response.status,
              statusText: error.response.statusText,
              data: error.response.data,
            }
          : undefined,
      })
      throw error
    }
  },

  async incrementProjectsCount(userId: string, delta: number, telegramUserData?: TelegramWebApps.WebAppUser): Promise<void> {
    console.log('[Users] 🔄 incrementProjectsCount: начало обновления счетчика проектов:', {
      userId,
      delta,
      hasTelegramUserData: !!telegramUserData,
    })

    try {
      // Сначала ищем документ по ID = telegram_id
      let userRef = doc(usersCollection, userId)
      let userDocSnapshot = await getDoc(userRef)
      let actualDocumentId = userId

      // Если документ не найден по ID, ищем по полю telegram_id
      if (!userDocSnapshot.exists()) {
        console.log('[Users] 🔍 incrementProjectsCount: документ не найден по ID, ищем по полю telegram_id:', {
          userId,
          documentId: userId,
        })

        const q = query(
          usersCollection,
          where('telegram_id', '==', userId),
        )

        const querySnapshot = await getDocs(q)

        if (!querySnapshot.empty) {
          // Найден пользователь по запросу
          const foundDoc = querySnapshot.docs[0]!
          actualDocumentId = foundDoc.id
          userRef = doc(usersCollection, actualDocumentId)
          userDocSnapshot = await getDoc(userRef)

          console.log('[Users] ✅ incrementProjectsCount: пользователь найден по запросу telegram_id:', {
            userId,
            foundDocumentId: actualDocumentId,
            telegramId: foundDoc.data()?.telegram_id,
          })

          // Если найдено несколько документов (не должно быть, но логируем)
          if (querySnapshot.docs.length > 1) {
            console.warn('[Users] ⚠️ incrementProjectsCount: найдено несколько документов с одинаковым telegram_id:', {
              userId,
              count: querySnapshot.docs.length,
              documentIds: querySnapshot.docs.map(d => d.id),
            })
          }
        }
        else {
          // Пользователь не найден вообще, создаем новый документ с ID = telegram_id
          console.log('[Users] 📝 incrementProjectsCount: пользователь не найден, создаем новый документ:', {
            userId,
            documentId: userId,
            hasTelegramUserData: !!telegramUserData,
          })

          // Формируем display_name из first_name и last_name
          let displayName: string | null = null
          if (telegramUserData) {
            displayName = telegramUserData.first_name
            if (telegramUserData.last_name) {
              displayName = `${displayName} ${telegramUserData.last_name}`
            }
          }

          const newUserData = {
            telegram_id: userId,
            created_at: Timestamp.now(),
            projects_count: 0,
            // Добавляем данные из Telegram если они есть
            ...(telegramUserData && {
              display_name: displayName,
              username: telegramUserData.username ?? null,
              avatar_url: telegramUserData.photo_url ?? null,
            }),
          }

          await setDoc(userRef, newUserData)
          console.log('[Users] ✅ incrementProjectsCount: новый пользователь создан:', {
            userId,
            documentId: userId,
            displayName,
            username: telegramUserData?.username,
            hasAvatarUrl: !!telegramUserData?.photo_url,
          })

          // Обновляем snapshot после создания
          userDocSnapshot = await getDoc(userRef)
        }
      }

      const userData = userDocSnapshot.exists() ? userDocSnapshot.data() : { projects_count: 0 }
      const currentCount = userData?.projects_count ?? 0
      const expectedNewCount = currentCount + delta

      console.log('[Users] 📊 incrementProjectsCount: текущее состояние:', {
        userId,
        documentId: actualDocumentId,
        currentProjectsCount: currentCount,
        delta,
        expectedNewCount,
      })

      // Обновляем счетчик через increment
      await updateDoc(userRef, {
        projects_count: increment(delta),
      } as any)

      console.log('[Users] ✅ incrementProjectsCount: обновление отправлено в Firestore:', {
        userId,
        documentId: actualDocumentId,
        delta,
        currentCount,
        expectedNewCount,
      })

      // Получаем новое значение после обновления
      const userDocAfter = await getDoc(userRef)
      if (userDocAfter.exists()) {
        const newCount = userDocAfter.data()?.projects_count ?? 0
        console.log('[Users] ✅ incrementProjectsCount: счетчик успешно обновлен:', {
          userId,
          documentId: actualDocumentId,
          oldCount: currentCount,
          newCount,
          delta,
          matchesExpected: newCount === expectedNewCount,
        })
      }
      else {
        console.warn('[Users] ⚠️ incrementProjectsCount: не удалось получить документ после обновления:', {
          userId,
          documentId: actualDocumentId,
        })
      }
    }
    catch (error: any) {
      console.error('[Users] ❌ incrementProjectsCount: ошибка при обновлении счетчика проектов:', {
        error,
        errorCode: error?.code,
        errorMessage: error?.message,
        errorName: error?.name,
        errorStack: error?.stack,
        userId,
        delta,
      })
      throw error
    }
  },
}

export default Users
