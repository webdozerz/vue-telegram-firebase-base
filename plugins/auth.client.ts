import { useAuth } from '../composables/useAuth'
import { useTelegram } from '../composables/useTelegram'
import { defineNuxtPlugin } from 'nuxt/app'

export default defineNuxtPlugin(async () => {
  console.log('[auth plugin] ===== ПЛАГИН ЗАГРУЖЕН =====', {
    isServer: typeof window === 'undefined',
    isClient: typeof window !== 'undefined',
    processEnv: process.env.NODE_ENV
  })

  // Плагин должен выполняться только на клиенте
  if (typeof window === 'undefined') {
    console.log('[auth plugin] Плагин выполняется на сервере, пропускаем')
    return
  }

  console.log('[auth plugin] Инициализация плагина авторизации (клиент)')

  try {
    const { autoAuth, isAuthenticated } = useAuth()
    const { isTMA, initialize, hasCompleteInitData } = useTelegram()

    console.log('[auth plugin] Состояние при инициализации', {
      isAuthenticated: isAuthenticated.value,
      isTMA: isTMA.value,
      hasWindow: typeof window !== 'undefined',
      hasTelegram: typeof window.Telegram !== 'undefined'
    })

    // Пытаемся авторизоваться при загрузке приложения
    const attemptAuth = async (retries = 15, delay = 500): Promise<void> => {
      console.log('[auth plugin] attemptAuth: попытка авторизации', {
        retriesLeft: retries,
        isAuthenticated: isAuthenticated.value,
        isTMA: isTMA.value
      })

      // Если уже авторизован, ничего не делаем
      if (isAuthenticated.value) {
        console.log('[auth plugin] attemptAuth: уже авторизован, пропускаем')
        return
      }

      // Если не в Telegram Mini App, не пытаемся авторизоваться
      if (!isTMA.value) {
        console.log('[auth plugin] attemptAuth: не в Telegram Mini App, пропускаем')
        return
      }

      // Инициализируем Telegram WebApp и ждем получения полного initData
      console.log('[auth plugin] attemptAuth: инициализация Telegram WebApp')
      const telegramInitialized = await initialize()

      if (!telegramInitialized) {
        console.warn('[auth plugin] attemptAuth: не удалось инициализировать Telegram WebApp', {
          retriesLeft: retries
        })

        // Если есть попытки, ждем и повторяем
        if (retries > 0) {
          console.log('[auth plugin] attemptAuth: ожидание перед повторной попыткой инициализации', {
            delay,
            retriesLeft: retries - 1
          })
          await new Promise(resolve => setTimeout(resolve, delay))
          return attemptAuth(retries - 1, delay)
        }

        console.error('[auth plugin] attemptAuth: не удалось инициализировать Telegram WebApp после всех попыток')
        return
      }

      // Проверяем, что initData полный перед попыткой авторизации
      if (!hasCompleteInitData.value) {
        console.warn('[auth plugin] attemptAuth: initData неполный после инициализации', {
          hasCompleteInitData: hasCompleteInitData.value,
          retriesLeft: retries
        })

        // Если есть попытки, ждем и повторяем
        if (retries > 0) {
          console.log('[auth plugin] attemptAuth: ожидание полного initData перед повторной попыткой', {
            delay,
            retriesLeft: retries - 1
          })
          await new Promise(resolve => setTimeout(resolve, delay))
          return attemptAuth(retries - 1, delay)
        }

        console.error('[auth plugin] attemptAuth: не удалось получить полный initData после всех попыток')
        return
      }

      console.log('[auth plugin] attemptAuth: initData полный, вызов autoAuth()')
      // Пытаемся авторизоваться
      const success = await autoAuth()

      if (success) {
        console.log('[auth plugin] attemptAuth: авторизация успешна')
        return
      }

      console.log('[auth plugin] attemptAuth: авторизация не удалась', {
        retriesLeft: retries
      })

      // Если не удалось и есть попытки, ждем и повторяем
      // (на случай, если Telegram Web App еще не инициализирован)
      if (retries > 0) {
        console.log('[auth plugin] attemptAuth: ожидание перед повторной попыткой', {
          delay,
          retriesLeft: retries - 1
        })
        await new Promise(resolve => setTimeout(resolve, delay))
        return attemptAuth(retries - 1, delay)
      }

      console.warn('[auth plugin] attemptAuth: все попытки исчерпаны, авторизация не удалась')
    }

    // Запускаем попытку авторизации
    console.log('[auth plugin] Запуск попытки авторизации')
    await attemptAuth()
    console.log('[auth plugin] Плагин авторизации инициализирован')
  } catch (error) {
    console.error('[auth plugin] ОШИБКА при инициализации плагина', error)
    throw error
  }
})
