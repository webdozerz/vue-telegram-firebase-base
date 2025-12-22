import { computed } from 'vue'
import { $fetch } from 'ofetch'
import { useFetch } from 'nuxt/app'
import { useAuthStore } from '../stores/auth'
import { useTelegram } from './useTelegram'
import type { FirestoreUser } from '../app/types/firestore.types'

interface LoginResponse {
  success: boolean
  token: string
  user: FirestoreUser
}

interface MeResponse {
  user: FirestoreUser
}

interface FetchError {
  status?: number
  statusText?: string
  data?: unknown
  message?: string
  response?: unknown
}

/**
 * Валидирует initData перед отправкой на сервер
 * Проверяет, что initData содержит полные данные (user, hash, auth_date), а не только query_id
 */
function validateInitData(initData: string): { isValid: boolean, reason?: string } {
  if (!initData || initData.length === 0) {
    return { isValid: false, reason: 'initData пустой' }
  }

  try {
    const params = new URLSearchParams(initData)
    const hasUser = params.has('user')
    const hasHash = params.has('hash')
    const hasAuthDate = params.has('auth_date')
    const hasQueryId = params.has('query_id')

    // Проверяем наличие обязательных параметров
    if (!hasUser) {
      return {
        isValid: false,
        reason: 'initData не содержит параметр user (возможно, содержит только query_id)'
      }
    }

    if (!hasHash) {
      return {
        isValid: false,
        reason: 'initData не содержит параметр hash'
      }
    }

    if (!hasAuthDate) {
      return {
        isValid: false,
        reason: 'initData не содержит параметр auth_date'
      }
    }

    // Дополнительная проверка: если есть только query_id без user, это невалидно
    if (hasQueryId && !hasUser) {
      return {
        isValid: false,
        reason: 'initData содержит только query_id без данных пользователя'
      }
    }

    // Проверяем, что user не пустой
    const userStr = params.get('user')
    if (!userStr || userStr.length === 0) {
      return {
        isValid: false,
        reason: 'initData содержит пустой параметр user'
      }
    }

    // Пытаемся распарсить user для проверки валидности JSON
    try {
      const userData = JSON.parse(userStr)
      if (!userData || !userData.id) {
        return {
          isValid: false,
          reason: 'initData содержит невалидные данные пользователя'
        }
      }
    } catch (error) {
      console.log(error)
      return {
        isValid: false,
        reason: 'initData содержит невалидный JSON в параметре user'
      }
    }

    return { isValid: true }
  } catch (error) {
    return {
      isValid: false,
      reason: `Ошибка при валидации initData: ${error instanceof Error ? error.message : String(error)}`
    }
  }
}

export const useAuth = () => {
  const authStore = useAuthStore()
  const { initData, isTMA } = useTelegram()

  /**
   * Авторизация через initData
   */
  const login = async (initDataValue?: string): Promise<boolean> => {
    const dataToUse = initDataValue || initData.value

    if (!dataToUse) {
      console.error('[useAuth] login: ошибка - нет initData', {
        isTMA: isTMA.value,
        hasInitData: !!dataToUse
      })
      return false
    }

    console.log('[useAuth] login: начало попытки авторизации', {
      initDataLength: dataToUse?.length || 0
    })

    // Валидация initData перед отправкой на сервер
    const validation = validateInitData(dataToUse)
    if (!validation.isValid) {
      console.error('[useAuth] login: initData невалиден', {
        reason: validation.reason,
        initDataLength: dataToUse.length,
        initDataPreview: `${dataToUse.substring(0, 100)}...`
      })
      return false
    }

    console.log('[useAuth] login: initData валиден, продолжение авторизации', {
      initDataLength: dataToUse.length,
      initDataPreview: `${dataToUse.substring(0, 50)}...`
    })

    try {
      authStore.setLoading(true)
      console.log('[useAuth] login: отправка запроса на /api/auth/login', {
        initDataLength: dataToUse.length,
        initDataPreview: `${dataToUse.substring(0, 50)}...`,
        hasUser: dataToUse.includes('user='),
        hasHash: dataToUse.includes('hash='),
        hasAuthDate: dataToUse.includes('auth_date=')
      })

      const response = await $fetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { initData: dataToUse }
      })

      console.log('[useAuth] login: получен ответ от сервера', {
        success: response?.success,
        hasToken: !!response?.token,
        hasUser: !!response?.user,
        userId: response?.user?.id,
        telegramId: response?.user?.telegram_id,
        fullResponse: response
      })

      if (!response) {
        console.error('[useAuth] login: ответ от сервера пустой')
        return false
      }

      if (!response.success) {
        console.error('[useAuth] login: сервер вернул success: false', {
          response
        })
        return false
      }

      if (!response.token || !response.user) {
        console.error('[useAuth] login: в ответе отсутствует токен или данные пользователя', {
          hasToken: !!response.token,
          hasUser: !!response.user,
          response
        })
        return false
      }

      authStore.setAuth(response.token, response.user)

      // Логирование успешной авторизации
      if (authStore.token && authStore.user) {
        console.log('✅ Успешная авторизация!')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('👤 Пользователь из БД:')
        console.log('  • ID (UUID):', authStore.user.id)
        console.log('  • Telegram ID:', authStore.user.telegram_id)
        console.log('  • Username:', authStore.user.username || 'Не указан')
        console.log('  • Display Name:', authStore.user.display_name || 'Не указан')
        console.log('  • Avatar URL:', authStore.user.avatar_url || 'Не указан')
        console.log('  • Bio:', authStore.user.bio || 'Не указан')
        console.log('  • Created At:', new Date(authStore.user.created_at).toLocaleString('ru-RU'))

        // Декодируем токен для получения информации о сессии
        try {
          const tokenParts = authStore.token.split('.')
          if (tokenParts.length === 3 && tokenParts[1]) {
            const payload = JSON.parse(atob(tokenParts[1]))
            console.log('🔑 JWT Токен:')
            console.log('  • Session ID (jti):', payload.jti)
            console.log('  • User ID (uid):', payload.uid)
            console.log('  • Telegram ID (tid):', payload.tid)
            console.log('  • Username (un):', payload.un || 'Не указан')
            console.log('  • Issued At:', new Date(payload.iat * 1000).toLocaleString('ru-RU'))
            console.log('  • Expires At:', new Date(payload.exp * 1000).toLocaleString('ru-RU'))
            console.log('  • Токен (первые/последние 20 символов):', `${authStore.token.substring(0, 20)}...${authStore.token.substring(authStore.token.length - 20)}`)
          }
        } catch (error) {
          console.error('Ошибка декодирования токена:', error)
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      }

      return true
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      const errorObj = error as FetchError

      console.error('[useAuth] login: исключение при выполнении', {
        error,
        errorMessage,
        errorStatus: errorObj?.status,
        errorStatusText: errorObj?.statusText,
        errorData: errorObj?.data,
        errorResponse: errorObj?.response
      })

      // Обработка HTTP ошибок от $fetch
      if (errorObj?.status) {
        console.error('[useAuth] login: HTTP ошибка', {
          status: errorObj.status,
          statusText: errorObj.statusText,
          data: errorObj.data,
          message: errorObj.message || errorMessage
        })
      }

      return false
    } finally {
      authStore.setLoading(false)
      console.log('[useAuth] login: завершено, isLoading = false')
    }
  }

  const logout = () => {
    authStore.clearAuth()
  }

  /**
   * Проверяет валидность токена через API
   */
  const checkAuth = async (): Promise<boolean> => {
    console.log('[useAuth] checkAuth: начало проверки авторизации', {
      hasToken: !!authStore.token,
      tokenLength: authStore.token?.length || 0
    })

    if (!authStore.token) {
      console.log('[useAuth] checkAuth: токен отсутствует, пропускаем проверку')
      return false
    }

    try {
      authStore.setLoading(true)
      console.log('[useAuth] checkAuth: отправка запроса на /api/auth/me с токеном')

      const { data, error } = await useFetch<MeResponse>('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${authStore.token}`
        }
      })

      if (error.value) {
        console.error('[useAuth] checkAuth: ошибка при проверке авторизации', {
          statusCode: error.value.statusCode,
          statusMessage: error.value.statusMessage,
          message: error.value.message
        })

        // Токен невалиден, удаляем его
        if (error.value.statusCode === 401) {
          console.log('[useAuth] checkAuth: токен невалиден (401), удаляем токен и пользователя')
          authStore.clearAuth()
        }
        return false
      }

      if (data.value?.user) {
        authStore.setUser(data.value.user)

        // Логирование успешной проверки авторизации
        if (authStore.token && authStore.user) {
          console.log('✅ Авторизация подтверждена!')
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          console.log('👤 Пользователь из БД:')
          console.log('  • ID (UUID):', authStore.user.id)
          console.log('  • Telegram ID:', authStore.user.telegram_id)
          console.log('  • Username:', authStore.user.username || 'Не указан')
          console.log('  • Display Name:', authStore.user.display_name || 'Не указан')

          // Декодируем токен для получения информации о сессии
          try {
            const tokenParts = authStore.token.split('.')
            if (tokenParts.length === 3 && tokenParts[1]) {
              const payload = JSON.parse(atob(tokenParts[1]))
              console.log('🔑 JWT Токен (валидный):')
              console.log('  • Session ID (jti):', payload.jti)
              console.log('  • Expires At:', new Date(payload.exp * 1000).toLocaleString('ru-RU'))
            }
          } catch (error) {
            console.error('Ошибка декодирования токена:', error)
          }

          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        }

        return true
      }

      console.warn('[useAuth] checkAuth: ответ от сервера не содержит данных пользователя')
      return false
    } catch (error) {
      console.error('[useAuth] checkAuth: исключение при проверке авторизации', error)
      authStore.clearAuth()
      return false
    } finally {
      authStore.setLoading(false)
      console.log('[useAuth] checkAuth: завершено, isLoading = false')
    }
  }

  /**
   * Автоматическая авторизация: проверяет токен, если невалиден - авторизуется через initData
   */
  const autoAuth = async (): Promise<boolean> => {
    console.log('[useAuth] autoAuth: начало автоматической авторизации', {
      hasToken: !!authStore.token,
      isTMA: isTMA.value,
      hasInitData: !!initData.value
    })

    // 1. Проверяем сохраненный токен
    if (authStore.token) {
      console.log('[useAuth] autoAuth: шаг 1 - проверка сохраненного токена')
      const isValid = await checkAuth()
      if (isValid) {
        console.log('[useAuth] autoAuth: токен валиден, авторизация успешна')
        return true
      }
      console.log('[useAuth] autoAuth: токен невалиден или проверка не удалась')
    } else {
      console.log('[useAuth] autoAuth: токен отсутствует, переходим к шагу 2')
    }

    // 2. Если токена нет или он невалиден, пытаемся авторизоваться через initData
    if (isTMA.value && initData.value) {
      console.log('[useAuth] autoAuth: шаг 2 - попытка авторизации через initData')
      const loginResult = await login()
      console.log('[useAuth] autoAuth: результат логина', { success: loginResult })
      return loginResult
    }

    // 3. Если Telegram еще не инициализирован, ждем
    // Это обрабатывается в плагине через retry логику
    console.log('[useAuth] autoAuth: шаг 3 - Telegram не инициализирован, ожидание')
    return false
  }

  return {
    user: computed(() => authStore.user),
    token: computed(() => authStore.token),
    isLoading: computed(() => authStore.isLoading),
    login,
    logout,
    checkAuth,
    autoAuth,
    isAuthenticated: computed(() => authStore.isAuthenticated)
  }
}
