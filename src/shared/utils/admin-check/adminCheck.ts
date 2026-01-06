import type { Auth } from 'firebase/auth'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

import { logInfo } from '../error-logger/errorLogger'

/**
 * Ожидает инициализации Firebase Auth
 * Использует authStateReady() если доступен, иначе fallback на onAuthStateChanged
 */
export function waitForAuthReady(auth: Auth): Promise<void> {
  // Проверяем, доступен ли authStateReady (Firebase v9.0.0+)
  if ('authStateReady' in auth && typeof auth.authStateReady === 'function') {
    logInfo('[AdminCheck] Используем authStateReady() для ожидания инициализации Auth')
    return auth.authStateReady()
  }

  // Fallback: используем onAuthStateChanged с Promise
  logInfo('[AdminCheck] Используем onAuthStateChanged для ожидания инициализации Auth')
  return new Promise<void>((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      unsubscribe()
      resolve()
    })
  })
}

/**
 * Получает список UID администраторов из переменной окружения
 * Формат: VITE_ADMIN_UIDS=uid1,uid2,uid3
 */
function getAdminUids(): string[] {
  const adminUidsEnv = import.meta.env.VITE_ADMIN_UIDS

  logInfo('[AdminCheck] Загрузка админских UID из переменной окружения', {
    hasEnvVar: !!adminUidsEnv,
    envValue: adminUidsEnv || '(пусто)',
  })

  if (!adminUidsEnv) {
    logInfo('[AdminCheck] ⚠️ Переменная VITE_ADMIN_UIDS не установлена')
    return []
  }

  const adminUids = adminUidsEnv.split(',').map(uid => uid.trim()).filter(Boolean)

  logInfo('[AdminCheck] Загруженные админские UID', {
    count: adminUids.length,
    uids: adminUids,
  })

  return adminUids
}

/**
 * Проверяет, является ли текущий пользователь администратором
 */
export function isAdmin(): boolean {
  logInfo('[AdminCheck] 🔍 Начало проверки прав администратора')

  const auth = getAuth()
  const currentUser = auth.currentUser

  logInfo('[AdminCheck] Проверка текущего пользователя', {
    hasCurrentUser: !!currentUser,
    userId: currentUser?.uid || '(нет пользователя)',
    userEmail: currentUser?.email || '(нет email)',
  })

  if (!currentUser) {
    logInfo('[AdminCheck] ❌ Пользователь не авторизован')
    return false
  }

  const adminUids = getAdminUids()
  const isUserAdmin = adminUids.includes(currentUser.uid)

  logInfo('[AdminCheck] Результат проверки прав администратора', {
    userId: currentUser.uid,
    adminUids,
    isAdmin: isUserAdmin,
    match: isUserAdmin ? '✅ Пользователь является администратором' : '❌ Пользователь НЕ является администратором',
  })

  return isUserAdmin
}

/**
 * Получает UID текущего пользователя
 */
export function getCurrentUserId(): string | null {
  const auth = getAuth()
  return auth.currentUser?.uid || null
}
