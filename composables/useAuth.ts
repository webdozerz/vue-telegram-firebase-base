import { useTelegram } from './useTelegram'
import { ref, computed } from 'vue'
import { useCookie, useFetch } from 'nuxt/app'

interface User {
  id: string
  telegram_id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  tech_stack: string[] | null
  created_at: string
}

interface LoginResponse {
  success: boolean
  token: string
  user: User
}

interface MeResponse {
  user: User
}

export const useAuth = () => {
  const { initData, isTMA } = useTelegram()
  const user = ref<User | null>(null)
  const token = useCookie<string | null>('token')
  const isLoading = ref(false)

  const login = async () => {
    if (!isTMA.value || !initData.value) {
      console.error('Not in Telegram Mini App')
      return false
    }

    try {
      isLoading.value = true
      const { data, error } = await useFetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: { initData: initData.value }
      })

      if (error.value) {
        console.error('Login error:', error.value)
        return false
      }

      if (data.value) {
        token.value = data.value?.token || null
        user.value = data.value?.user || null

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
      }

      return false
    } catch (error) {
      console.error('Login exception:', error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const checkAuth = async (): Promise<boolean> => {
    if (!token.value) {
      return false
    }

    try {
      isLoading.value = true
      const { data, error } = await useFetch<MeResponse>('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token.value}`
        }
      })

      if (error.value) {
        // Токен невалиден, удаляем его
        if (error.value.statusCode === 401) {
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

      return false
    } catch (error) {
      console.error('Check auth exception:', error)
      token.value = null
      user.value = null
      return false
    } finally {
      isLoading.value = false
    }
  }

  const autoAuth = async (): Promise<boolean> => {
    // 1. Проверяем сохраненный токен
    if (token.value) {
      const isValid = await checkAuth()
      if (isValid) {
        return true
      }
    }

    // 2. Если токена нет или он невалиден, пытаемся авторизоваться через initData
    if (isTMA.value && initData.value) {
      return await login()
    }

    // 3. Если Telegram еще не инициализирован, ждем
    // Это обрабатывается в плагине через retry логику
    return false
  }

  const logout = () => {
    token.value = null
    user.value = null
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
