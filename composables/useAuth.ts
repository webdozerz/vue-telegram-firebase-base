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
