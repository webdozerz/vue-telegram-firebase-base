import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { getAuth } from 'firebase/auth'

import { isAdmin, waitForAuthReady } from '@/shared/utils/admin-check/adminCheck'

/**
 * Middleware для защиты админ-маршрутов
 * Ожидает инициализации Firebase Auth перед проверкой прав администратора
 */
export async function adminGuard(
  _to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
) {
  const auth = getAuth()

  try {
    // Ждем, пока Firebase Auth восстановит сессию из localStorage
    // Это особенно важно при прямом переходе по URL
    console.log('[AdminGuard] ⏳ Ожидание инициализации Firebase Auth...')
    await waitForAuthReady(auth)

    console.log('[AdminGuard] ✅ Firebase Auth готов, проверяем права администратора', {
      currentUser: auth.currentUser?.uid || '(нет пользователя)',
    })

    if (isAdmin()) {
      console.log('[AdminGuard] ✅ Доступ разрешен')
      next()
    }
    else {
      // Перенаправляем на главную страницу, если пользователь не админ
      console.warn('[AdminGuard] ⚠️ Попытка доступа к админ-панели без прав администратора', {
        currentUser: auth.currentUser?.uid || '(нет пользователя)',
      })
      next('/')
    }
  }
  catch (error) {
    console.error('[AdminGuard] ❌ Ошибка при проверке прав администратора:', error)
    // В случае ошибки перенаправляем на главную страницу
    next('/')
  }
}
