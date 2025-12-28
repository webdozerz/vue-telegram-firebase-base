import { computed } from 'vue'

const STORAGE_KEY = 'telegram_webapp_initdata'

/**
 * Composable для работы с локальной разработкой и тестированием
 * Предоставляет fallback механизмы для получения initData когда Telegram WebApp недоступен
 */
export default function useLocalDevAuth() {
  /**
   * Получает initData из URL query параметров
   */
  function getInitDataFromQuery(): string | null {
    if (typeof window === 'undefined') {
      return null
    }

    try {
      const urlParams = new URLSearchParams(window.location.search)
      const initData = urlParams.get('initData')

      if (initData) {
        console.log('[LocalDevAuth] ✅ InitData найден в query параметрах')
        // Сохраняем в localStorage для повторного использования
        localStorage.setItem(STORAGE_KEY, initData)
        return initData
      }

      return null
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при получении initData из query:', error)
      return null
    }
  }

  /**
   * Получает initData из localStorage
   */
  function getInitDataFromStorage(): string | null {
    if (typeof window === 'undefined') {
      return null
    }

    try {
      const initData = localStorage.getItem(STORAGE_KEY)
      if (initData) {
        console.log('[LocalDevAuth] ✅ InitData найден в localStorage')
        return initData
      }

      return null
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при получении initData из localStorage:', error)
      return null
    }
  }

  /**
   * Получает initData с fallback механизмом:
   * 1. Из query параметров (приоритет)
   * 2. Из localStorage
   */
  function getInitData(): string | null {
    const fromQuery = getInitDataFromQuery()
    if (fromQuery) {
      return fromQuery
    }

    return getInitDataFromStorage()
  }

  /**
   * Сохраняет initData в localStorage
   */
  function saveInitData(initData: string): void {
    if (typeof window === 'undefined') {
      return
    }

    try {
      localStorage.setItem(STORAGE_KEY, initData)
      console.log('[LocalDevAuth] 💾 InitData сохранен в localStorage')
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при сохранении initData:', error)
    }
  }

  /**
   * Очищает сохраненный initData из localStorage
   */
  function clearInitData(): void {
    if (typeof window === 'undefined') {
      return
    }

    try {
      localStorage.removeItem(STORAGE_KEY)
      console.log('[LocalDevAuth] 🗑️ InitData удален из localStorage')
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при удалении initData:', error)
    }
  }

  /**
   * Проверяет, работает ли приложение в локальном режиме разработки
   */
  const isLocalDev = computed(() => {
    if (typeof window === 'undefined') {
      return false
    }

    return (
      window.location.hostname === 'localhost'
      || window.location.hostname === '127.0.0.1'
      || window.location.hostname.includes('localhost')
    )
  })

  return {
    getInitData,
    getInitDataFromQuery,
    getInitDataFromStorage,
    saveInitData,
    clearInitData,
    isLocalDev,
  }
}
