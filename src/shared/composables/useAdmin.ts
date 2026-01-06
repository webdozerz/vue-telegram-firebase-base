import { computed, ref } from 'vue'
import { getAuth, onAuthStateChanged } from 'firebase/auth'

import { isAdmin as checkIsAdmin } from '@/shared/utils/admin-check/adminCheck'

/**
 * Композабл для проверки прав администратора
 */
export function useAdmin() {
  const auth = getAuth()
  const isAdminValue = ref(checkIsAdmin())

  // Отслеживаем изменения состояния аутентификации
  onAuthStateChanged(auth, () => {
    isAdminValue.value = checkIsAdmin()
  })

  const isAdmin = computed(() => isAdminValue.value)

  return {
    isAdmin,
  }
}
