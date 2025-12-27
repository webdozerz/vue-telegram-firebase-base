import {
  addDoc,
  collection,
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
      // Ищем пользователя по telegram_id, так как документы могут иметь другой ID
      const userQuery = query(
        usersCollection,
        where('telegram_id', '==', userId),
      )

      const userQuerySnapshot = await getDocs(userQuery)
      let userDocSnapshot = userQuerySnapshot.docs[0] || null

      // Если пользователь не найден, создаем новый документ
      if (!userDocSnapshot) {
        console.log('[Users] 📝 incrementProjectsCount: пользователь не найден, создаем новый документ:', {
          userId,
        })

        const newUserData = {
          telegram_id: userId,
          created_at: Timestamp.now(),
          projects_count: 0,
        }

        const newUserRef = await addDoc(usersCollection, newUserData)
        console.log('[Users] ✅ incrementProjectsCount: новый пользователь создан:', {
          userId,
          documentId: newUserRef.id,
        })

        // Получаем созданный документ
        const newUserDoc = await getDoc(newUserRef)
        if (newUserDoc.exists()) {
          userDocSnapshot = newUserDoc
        }
        else {
          throw new Error(`Failed to create user with telegram_id ${userId}`)
        }
      }

      if (!userDocSnapshot) {
        throw new Error(`User with telegram_id ${userId} not found and could not be created`)
      }

      const userRef = userDocSnapshot.ref
      const userData = userDocSnapshot.data()
      const currentCount = userData?.projects_count ?? 0
      const expectedNewCount = currentCount + delta

      console.log('[Users] 📊 incrementProjectsCount: текущее состояние:', {
        userId,
        documentId: userDocSnapshot.id,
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
        documentId: userDocSnapshot.id,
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
          documentId: userDocSnapshot.id,
          oldCount: currentCount,
          newCount,
          delta,
          matchesExpected: newCount === expectedNewCount,
        })
      }
      else {
        console.warn('[Users] ⚠️ incrementProjectsCount: не удалось получить документ после обновления:', {
          userId,
          documentId: userDocSnapshot.id,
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
