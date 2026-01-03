import { computed } from 'vue'

const STORAGE_KEY = 'telegram_webapp_initdata'

/**
 * Composable для работы с локальной разработкой и тестированием
 * Предоставляет fallback механизмы для получения initData когда Telegram WebApp недоступен
 */
export default function useLocalDevAuth() {
  /**
   * Проверяет, является ли initData полным (содержит обязательные поля)
   */
  function isInitDataComplete(initData: string | null): boolean {
    if (!initData || typeof initData !== 'string') {
      return false
    }

    try {
      const urlParams = new URLSearchParams(initData)
      // Проверяем наличие обязательных полей для валидного initData
      const hasHash = urlParams.has('hash')
      const hasUser = urlParams.has('user')
      const hasAuthDate = urlParams.has('auth_date')

      // Минимум должны быть hash и user для полного initData
      return hasHash && hasUser && hasAuthDate
    }
    catch (error) {
      console.warn('[LocalDevAuth] Ошибка при проверке полноты initData:', error)
      return false
    }
  }

  /**
   * Получает initData из URL query параметров
   */
  function getInitDataFromQuery(): string | null {
    if (typeof window === 'undefined') {
      console.log('[LocalDevAuth] ⚠️ window не определен (SSR)')
      return null
    }

    try {
      const url = window.location.href
      const search = window.location.search
      console.log('[LocalDevAuth] 🔍 Проверка query параметров:', {
        url,
        search,
        hasSearch: !!search,
      })

      const urlParams = new URLSearchParams(search)
      const initDataFromUrl = urlParams.get('initData')

      if (initDataFromUrl) {
        // Проверяем, есть ли уже полное значение в localStorage
        const existingInitData = localStorage.getItem(STORAGE_KEY)
        const isExistingComplete = isInitDataComplete(existingInitData)
        const isUrlComplete = isInitDataComplete(initDataFromUrl)

        console.log('[LocalDevAuth] 🔍 InitData найден в query параметрах:', {
          length: initDataFromUrl.length,
          preview: `${initDataFromUrl.substring(0, 50)}...`,
          isUrlComplete,
          hasExisting: !!existingInitData,
          isExistingComplete,
        })

        // Сохраняем в localStorage только если:
        // 1. В localStorage нет значения ИЛИ
        // 2. Значение из query параметров полное (даже если в localStorage уже есть значение)
        if (!existingInitData || isUrlComplete) {
          if (isUrlComplete) {
            console.log('[LocalDevAuth] ✅ Сохраняем полный initData из query параметров в localStorage')
            localStorage.setItem(STORAGE_KEY, initDataFromUrl)
          }
          else {
            console.warn('[LocalDevAuth] ⚠️ InitData из query параметров неполный, не сохраняем в localStorage')
          }
          return initDataFromUrl
        }
        else {
          // Если в localStorage уже есть полное значение, не перезаписываем его неполным из query
          console.log('[LocalDevAuth] ℹ️ В localStorage уже есть полное значение, используем его вместо неполного из query')
          return existingInitData
        }
      }

      console.log('[LocalDevAuth] ℹ️ InitData не найден в query параметрах')
      return null
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при получении initData из query:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
      })
      return null
    }
  }

  /**
   * Получает initData из localStorage
   */
  function getInitDataFromStorage(): string | null {
    if (typeof window === 'undefined') {
      console.log('[LocalDevAuth] ⚠️ window не определен (SSR)')
      return null
    }

    try {
      console.log('[LocalDevAuth] 🔍 Проверка localStorage:', {
        storageKey: STORAGE_KEY,
        localStorageAvailable: typeof localStorage !== 'undefined',
      })

      const initData = localStorage.getItem(STORAGE_KEY)
      if (initData) {
        console.log('[LocalDevAuth] ✅ InitData найден в localStorage:', {
          length: initData.length,
          preview: `${initData.substring(0, 50)}...`,
        })
        return initData
      }

      console.log('[LocalDevAuth] ℹ️ InitData не найден в localStorage')
      return null
    }
    catch (error) {
      console.error('[LocalDevAuth] ❌ Ошибка при получении initData из localStorage:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
      })
      return null
    }
  }

  /**
   * Получает initData с fallback механизмом:
   * 1. Из query параметров (приоритет)
   * 2. Из localStorage
   */
  function getInitData(): string | null {
    console.log('[LocalDevAuth] 🚀 Начало получения initData с fallback механизмом')

    const fromQuery = getInitDataFromQuery()
    if (fromQuery) {
      console.log('[LocalDevAuth] ✅ InitData получен из query параметров (приоритет)')
      return fromQuery
    }

    console.log('[LocalDevAuth] 🔄 Query параметры пусты, проверяем localStorage...')
    const fromStorage = getInitDataFromStorage()

    if (fromStorage) {
      console.log('[LocalDevAuth] ✅ InitData получен из localStorage')
      return fromStorage
    }

    console.warn('[LocalDevAuth] ⚠️ InitData не найден ни в query параметрах, ни в localStorage')
    return null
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

    const hostname = window.location.hostname
    const isLocal = (
      hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname.includes('localhost')
    )

    console.log('[LocalDevAuth] 🔍 Проверка локального режима:', {
      hostname,
      isLocal,
      fullUrl: window.location.href,
    })

    return isLocal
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
