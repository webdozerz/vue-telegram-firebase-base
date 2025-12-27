import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  increment,
  orderBy,
  query,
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
      const userRef = doc(usersCollection, userId)

      // Получаем текущее значение projects_count до обновления
      const userDocBefore = await getDoc(userRef)
      if (!userDocBefore.exists()) {
        console.error('[Users] ❌ incrementProjectsCount: пользователь не найден:', {
          userId,
          userRefPath: userRef.path,
        })
        throw new Error(`User with id ${userId} not found`)
      }

      const currentCount = userDocBefore.data()?.projects_count ?? 0
      const expectedNewCount = currentCount + delta

      console.log('[Users] 📊 incrementProjectsCount: текущее состояние:', {
        userId,
        currentProjectsCount: currentCount,
        delta,
        expectedNewCount,
      })

      // Обновляем счетчик
      await updateDoc(userRef, {
        projects_count: increment(delta),
      } as any)

      console.log('[Users] ✅ incrementProjectsCount: обновление отправлено в Firestore:', {
        userId,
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
          oldCount: currentCount,
          newCount,
          delta,
          matchesExpected: newCount === expectedNewCount,
        })
      }
      else {
        console.warn('[Users] ⚠️ incrementProjectsCount: не удалось получить документ после обновления:', {
          userId,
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
