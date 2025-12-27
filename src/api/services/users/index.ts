import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  orderBy,
  query,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'

import { firebaseApp } from '@/config/firebase'

import type { IUser } from './types'

const db = getFirestore(firebaseApp)
const usersCollection = collection(db, 'users')

const Users = {
  async getAllUsers(): Promise<IUser[]> {
    console.log('[Users] 🔄 getAllUsers: начало запроса пользователей с проектами')

    try {
      const q = query(
        usersCollection,
        where('projects_count', '>', 0),
        orderBy('created_at', 'desc'),
      )

      console.log('[Users] 📋 getAllUsers: параметры запроса:', {
        collection: 'users',
        filter: 'projects_count > 0',
        orderBy: 'created_at desc',
      })

      const querySnapshot = await getDocs(q)
      const usersCount = querySnapshot.docs.length

      console.log('[Users] 📊 getAllUsers: найдено пользователей:', usersCount)

      const users = querySnapshot.docs.map((docSnapshot) => {
        const userData = docSnapshot.data()
        const projectsCount = userData?.projects_count ?? 0

        console.log('[Users] 👤 getAllUsers: пользователь:', {
          id: docSnapshot.id,
          displayName: userData?.display_name || userData?.username || 'N/A',
          projectsCount,
        })

        return {
          id: docSnapshot.id,
          ...userData,
          created_at: userData.created_at || Timestamp.now(),
        }
      }) as IUser[]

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
      })
      throw error
    }
  },

  async incrementProjectsCount(userId: string, delta: number): Promise<void> {
    console.log('[Users] 🔄 incrementProjectsCount: начало обновления счетчика проектов:', {
      userId,
      delta,
    })

    try {
      // Используем doc() с userId напрямую, так как userId = telegram_id = request.auth.uid
      // Это обеспечивает соответствие ID документа правилам безопасности
      const userRef = doc(usersCollection, userId)
      const userDocSnapshot = await getDoc(userRef)

      // Если пользователь не найден, создаем новый документ с ID = userId
      if (!userDocSnapshot.exists()) {
        console.log('[Users] 📝 incrementProjectsCount: пользователь не найден, создаем новый документ:', {
          userId,
          documentId: userId,
        })

        const newUserData = {
          telegram_id: userId,
          created_at: Timestamp.now(),
          projects_count: 0,
        }

        await setDoc(userRef, newUserData)
        console.log('[Users] ✅ incrementProjectsCount: новый пользователь создан:', {
          userId,
          documentId: userId,
        })
      }

      const userData = userDocSnapshot.exists() ? userDocSnapshot.data() : { projects_count: 0 }
      const currentCount = userData?.projects_count ?? 0
      const expectedNewCount = currentCount + delta

      console.log('[Users] 📊 incrementProjectsCount: текущее состояние:', {
        userId,
        documentId: userId,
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
        documentId: userId,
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
          documentId: userId,
          oldCount: currentCount,
          newCount,
          delta,
          matchesExpected: newCount === expectedNewCount,
        })
      }
      else {
        console.warn('[Users] ⚠️ incrementProjectsCount: не удалось получить документ после обновления:', {
          userId,
          documentId: userId,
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
