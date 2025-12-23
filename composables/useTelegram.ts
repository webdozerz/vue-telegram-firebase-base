import { computed, ref } from 'vue'

type Platform
  = | 'android'
    | 'android_x'
    | 'ios'
    | 'macos'
    | 'tdesktop'
    | 'weba'
    | 'webk'
    | 'unigram'
    | 'unknown'

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        platform: Platform
        expand: () => void
        enableClosingConfirmation: () => void
        disableVerticalSwipes: () => void
        requestFullscreen: () => void
        ready: () => void
        initData: string
        initDataUnsafe: {
          user: {
            id: string
            username: string
            first_name: string
            last_name: string
            photo_url: string
            language_code: string
          }
        }
      }
    }
  }
}

/**
 * Проверяет, что initData содержит полные данные пользователя, а не только query_id
 */
function isInitDataComplete(initData: string): boolean {
  if (!initData || initData.length === 0) {
    return false
  }

  try {
    const params = new URLSearchParams(initData)
    const hasUser = params.has('user')
    const hasHash = params.has('hash')
    const hasAuthDate = params.has('auth_date')

    // initData должен содержать как минимум user, hash и auth_date для валидной авторизации
    const isComplete = hasUser && hasHash && hasAuthDate

    console.log('[useTelegram] Проверка полноты initData', {
      hasUser,
      hasHash,
      hasAuthDate,
      isComplete,
      initDataLength: initData.length,
      params: Array.from(params.keys())
    })

    return isComplete
  } catch (error) {
    console.error('[useTelegram] Ошибка при проверке полноты initData', error)
    return false
  }
}

/**
 * Ожидает загрузки и готовности Telegram WebApp SDK
 */
async function waitForTelegramSDK(maxRetries = 10, delay = 200): Promise<boolean> {
  for (let i = 0; i < maxRetries; i++) {
    if (typeof window !== 'undefined' && typeof window.Telegram !== 'undefined' && window.Telegram?.WebApp) {
      console.log('[useTelegram] Telegram SDK найден', { attempt: i + 1 })
      return true
    }
    console.log('[useTelegram] Ожидание загрузки Telegram SDK', { attempt: i + 1, maxRetries })
    await new Promise(resolve => setTimeout(resolve, delay))
  }
  console.warn('[useTelegram] Telegram SDK не загружен после всех попыток')
  return false
}

const INIT_DATA_STORAGE_KEY = 'telegram_init_data'

/**
 * Сохраняет полный initData в sessionStorage
 */
function saveInitDataToStorage(initData: string): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    if (initData && isInitDataComplete(initData)) {
      sessionStorage.setItem(INIT_DATA_STORAGE_KEY, initData)
      console.log('[useTelegram] initData сохранен в sessionStorage', {
        initDataLength: initData.length
      })
    }
  } catch (error) {
    console.error('[useTelegram] Ошибка при сохранении initData в sessionStorage', error)
  }
}

/**
 * Читает сохраненный initData из sessionStorage
 */
function getInitDataFromStorage(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    const savedInitData = sessionStorage.getItem(INIT_DATA_STORAGE_KEY)
    if (savedInitData && isInitDataComplete(savedInitData)) {
      console.log('[useTelegram] initData найден в sessionStorage', {
        initDataLength: savedInitData.length
      })
      return savedInitData
    }
  } catch (error) {
    console.error('[useTelegram] Ошибка при чтении initData из sessionStorage', error)
  }
  return null
}

/**
 * Инициализирует Telegram WebApp и ждет готовности initData
 */
async function initializeTelegramWebApp(maxRetries = 20, delay = 300): Promise<string | null> {
  // 0. Проверяем сохраненный initData в sessionStorage
  const savedInitData = getInitDataFromStorage()
  if (savedInitData) {
    console.log('[useTelegram] Используем сохраненный initData из sessionStorage')
    return savedInitData
  }

  // 1. Ждем загрузки SDK
  const sdkReady = await waitForTelegramSDK(maxRetries, delay)
  if (!sdkReady) {
    console.error('[useTelegram] Не удалось дождаться загрузки Telegram SDK')
    return null
  }

  // 2. Вызываем ready() для инициализации WebApp
  try {
    if (window.Telegram?.WebApp) {
      console.log('[useTelegram] Вызов Telegram.WebApp.ready()')
      window.Telegram.WebApp.ready()

      // Даем время на инициализацию после вызова ready()
      await new Promise(resolve => setTimeout(resolve, 100))
    }
  } catch (error) {
    console.error('[useTelegram] Ошибка при вызове Telegram.WebApp.ready()', error)
  }

  // 3. Ждем получения полного initData с retry логикой
  for (let i = 0; i < maxRetries; i++) {
    const initData = window.Telegram?.WebApp?.initData || ''

    if (initData && isInitDataComplete(initData)) {
      console.log('[useTelegram] Полный initData получен', {
        attempt: i + 1,
        initDataLength: initData.length
      })
      // Сохраняем в sessionStorage для последующего использования
      saveInitDataToStorage(initData)
      return initData
    }

    console.log('[useTelegram] Ожидание полного initData', {
      attempt: i + 1,
      maxRetries,
      currentInitDataLength: initData.length,
      isComplete: isInitDataComplete(initData),
      currentParams: initData ? Array.from(new URLSearchParams(initData).keys()) : []
    })

    await new Promise(resolve => setTimeout(resolve, delay))
  }

  console.warn('[useTelegram] Не удалось получить полный initData после всех попыток')
  return null
}

export const useTelegram = () => {
  const isInitialized = ref(false)
  const initDataRef = ref<string>('')

  // Безопасный доступ к Telegram WebApp только на клиенте
  // Используем computed для реактивности и защиты от SSR
  const tg = computed(() => {
    // Проверяем, что мы на клиенте (не на сервере)
    if (typeof window !== 'undefined' && typeof window.Telegram !== 'undefined') {
      return window.Telegram?.WebApp
    }
    return undefined
  })

  const isMobile = computed(() => {
    const platform = tg.value?.platform
    return ['android', 'ios', 'unigram'].includes(platform || '')
  })

  const initData = computed(() => {
    // Если есть сохраненный полный initData в ref, используем его
    if (initDataRef.value && isInitDataComplete(initDataRef.value)) {
      return initDataRef.value
    }

    // Проверяем sessionStorage
    const savedInitData = getInitDataFromStorage()
    if (savedInitData) {
      initDataRef.value = savedInitData
      return savedInitData
    }

    // Иначе пытаемся получить из Telegram WebApp
    const currentInitData = tg.value?.initData || ''

    // Сохраняем полный initData для последующего использования
    if (currentInitData && isInitDataComplete(currentInitData)) {
      initDataRef.value = currentInitData
      saveInitDataToStorage(currentInitData)
      return currentInitData
    }

    return currentInitData
  })

  const user = computed(() => tg.value?.initDataUnsafe?.user)
  const isTMA = computed(() => !!tg.value)

  /**
   * Инициализирует Telegram WebApp и получает полный initData
   */
  const initialize = async (): Promise<boolean> => {
    if (isInitialized.value) {
      console.log('[useTelegram] Уже инициализирован')
      // Проверяем, что у нас есть полный initData
      if (initDataRef.value && isInitDataComplete(initDataRef.value)) {
        return true
      }
      // Если нет, пытаемся получить заново
      console.log('[useTelegram] Инициализирован, но initData неполный, пытаемся получить заново')
    }

    console.log('[useTelegram] Начало инициализации Telegram WebApp')
    const fullInitData = await initializeTelegramWebApp()

    if (fullInitData) {
      initDataRef.value = fullInitData
      isInitialized.value = true
      console.log('[useTelegram] Инициализация завершена успешно', {
        initDataLength: fullInitData.length,
        hasUser: fullInitData.includes('user='),
        hasHash: fullInitData.includes('hash=')
      })
      return true
    }

    console.warn('[useTelegram] Инициализация не удалась, но продолжаем работу')
    return false
  }

  /**
   * Проверяет, содержит ли текущий initData полные данные
   */
  const hasCompleteInitData = computed(() => {
    return isInitDataComplete(initData.value)
  })

  const launchApp = () => {
    const tgInstance = tg.value
    console.log('TG WebApp', tgInstance)
    if (tgInstance) {
      tgInstance.expand()
      tgInstance.enableClosingConfirmation()
      tgInstance.disableVerticalSwipes()
      tgInstance.requestFullscreen()
    }
  }

  return {
    tg,
    initData,
    user,
    isTMA,
    isInitialized: computed(() => isInitialized.value),
    hasCompleteInitData,
    initialize,
    launchApp,
    isMobile
  }
}
