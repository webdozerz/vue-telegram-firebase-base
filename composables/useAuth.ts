import { useTelegram } from './useTelegram'
import { ref, computed, watch } from 'vue'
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

const TOKEN_STORAGE_KEY = 'auth_token'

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

// Функция для чтения токена из localStorage
const getTokenFromStorage = (): string | null => {
  if (typeof window === 'undefined') {
    console.log('[useAuth] getTokenFromStorage: window is undefined (SSR)')
    return null
  }
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      console.log('[useAuth] getTokenFromStorage: токен найден в localStorage', {
        tokenLength: token.length,
        tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
      })
    } else {
      console.log('[useAuth] getTokenFromStorage: токен не найден в localStorage')
    }
    return token
  } catch (error) {
    console.error('[useAuth] getTokenFromStorage: ошибка чтения из localStorage', error)
    return null
  }
}

// Функция для сохранения токена в localStorage
const saveTokenToStorage = (token: string | null): void => {
  if (typeof window === 'undefined') {
    console.log('[useAuth] saveTokenToStorage: window is undefined (SSR), пропускаем сохранение')
    return
  }
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      console.log('[useAuth] saveTokenToStorage: токен сохранен в localStorage', {
        tokenLength: token.length,
        tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
      })
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      console.log('[useAuth] saveTokenToStorage: токен удален из localStorage')
    }
  } catch (error) {
    console.error('[useAuth] saveTokenToStorage: ошибка сохранения в localStorage', error)
    // Игнорируем ошибки localStorage (например, в приватном режиме)
  }
}

export const useAuth = () => {
  const { initData, isTMA } = useTelegram()
  const user = ref<FirestoreUser | null>(null)
  const token = ref<string | null>(getTokenFromStorage())
  const isLoading = ref(false)

  console.log('[useAuth] Инициализация useAuth', {
    hasToken: !!token.value,
    isTMA: isTMA.value,
    hasInitData: !!initData.value,
    initDataLength: initData.value?.length || 0
  })

  // Синхронизируем токен с localStorage при изменении
  watch(token, (newToken, oldToken) => {
    console.log('[useAuth] watch token: токен изменен', {
      hadToken: !!oldToken,
      hasToken: !!newToken,
      tokenChanged: oldToken !== newToken
    })
    saveTokenToStorage(newToken)
  }, { immediate: false })

  const login = async () => {
    console.log('[useAuth] login: начало попытки авторизации', {
      isTMA: isTMA.value,
      hasInitData: !!initData.value,
      initDataLength: initData.value?.length || 0
    })

    if (!isTMA.value || !initData.value) {
      console.error('[useAuth] login: ошибка - не в Telegram Mini App или нет initData', {
        isTMA: isTMA.value,
        hasInitData: !!initData.value
      })
      return false
    }

    // Валидация initData перед отправкой на сервер
    const validation = validateInitData(initData.value)
    if (!validation.isValid) {
      console.error('[useAuth] login: initData невалиден', {
        reason: validation.reason,
        initDataLength: initData.value.length,
        initDataPreview: `${initData.value.substring(0, 100)}...`
      })
      return false
    }

    console.log('[useAuth] login: initData валиден, продолжение авторизации', {
      initDataLength: initData.value.length,
      initDataPreview: `${initData.value.substring(0, 50)}...`
    })

    try {
      isLoading.value = true
      console.log('[useAuth] login: отправка запроса на /api/auth/login', {
        initDataLength: initData.value.length,
        initDataPreview: `${initData.value.substring(0, 50)}...`,
        hasUser: initData.value.includes('user='),
        hasHash: initData.value.includes('hash='),
        hasAuthDate: initData.value.includes('auth_date=')
      })

      const response = await $fetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { initData: initData.value }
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

      token.value = response.token
      user.value = response.user

      // Логирование успешной авторизации
      if (token.value && user.value) {
        console.log('✅ Успешная авторизация!')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log('👤 Пользователь из БД:')
        console.log('  • ID (UUID):', user.value.id)
        console.log('  • Telegram ID:', user.value.telegram_id)
        console.log('  • Username:', user.value.username || 'Не указан')
        console.log('  • Display Name:', user.value.display_name || 'Не указан')
        console.log('  • Avatar URL:', user.value.avatar_url || 'Не указан')
        console.log('  • Bio:', user.value.bio || 'Не указан')
        console.log('  • Created At:', new Date(user.value.created_at).toLocaleString('ru-RU'))

        // Декодируем токен для получения информации о сессии
        try {
          const tokenParts = token.value.split('.')
          if (tokenParts.length === 3 && tokenParts[1]) {
            const payload = JSON.parse(atob(tokenParts[1]))
            console.log('🔑 JWT Токен:')
            console.log('  • Session ID (jti):', payload.jti)
            console.log('  • User ID (uid):', payload.uid)
            console.log('  • Telegram ID (tid):', payload.tid)
            console.log('  • Username (un):', payload.un || 'Не указан')
            console.log('  • Issued At:', new Date(payload.iat * 1000).toLocaleString('ru-RU'))
            console.log('  • Expires At:', new Date(payload.exp * 1000).toLocaleString('ru-RU'))
            console.log('  • Токен (первые/последние 20 символов):', `${token.value.substring(0, 20)}...${token.value.substring(token.value.length - 20)}`)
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
      isLoading.value = false
      console.log('[useAuth] login: завершено, isLoading = false')
    }
  }

  const checkAuth = async (): Promise<boolean> => {
    console.log('[useAuth] checkAuth: начало проверки авторизации', {
      hasToken: !!token.value,
      tokenLength: token.value?.length || 0
    })

    if (!token.value) {
      console.log('[useAuth] checkAuth: токен отсутствует, пропускаем проверку')
      return false
    }

    try {
      isLoading.value = true
      console.log('[useAuth] checkAuth: отправка запроса на /api/auth/me с токеном')

      const { data, error } = await useFetch<MeResponse>('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token.value}`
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
          token.value = null
          user.value = null
        }
        return false
      }

      if (data.value?.user) {
        user.value = data.value.user

        // Логирование успешной проверки авторизации
        if (token.value && user.value) {
          console.log('✅ Авторизация подтверждена!')
          console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
          console.log('👤 Пользователь из БД:')
          console.log('  • ID (UUID):', user.value.id)
          console.log('  • Telegram ID:', user.value.telegram_id)
          console.log('  • Username:', user.value.username || 'Не указан')
          console.log('  • Display Name:', user.value.display_name || 'Не указан')

          // Декодируем токен для получения информации о сессии
          try {
            const tokenParts = token.value.split('.')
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
      token.value = null
      user.value = null
      return false
    } finally {
      isLoading.value = false
      console.log('[useAuth] checkAuth: завершено, isLoading = false')
    }
  }

  const autoAuth = async (): Promise<boolean> => {
    console.log('[useAuth] autoAuth: начало автоматической авторизации', {
      hasToken: !!token.value,
      isTMA: isTMA.value,
      hasInitData: !!initData.value
    })

    // 1. Проверяем сохраненный токен
    if (token.value) {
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

  const logout = () => {
    console.log('[useAuth] logout: выход из системы', {
      hadToken: !!token.value,
      hadUser: !!user.value
    })
    token.value = null
    user.value = null
    console.log('[useAuth] logout: токен и пользователь очищены')
  }

  return {
    user,
    token,
    isLoading: computed(() => isLoading.value),
    login,
    logout,
    checkAuth,
    autoAuth,
    isAuthenticated: computed(() => !!token.value && !!user.value)
  }
}
