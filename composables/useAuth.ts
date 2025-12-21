import { useTelegram } from './useTelegram'
import { ref, computed } from 'vue'
import { useCookie, useFetch } from 'nuxt/app'

interface User {
  id: string
  username: string
  first_name: string
  last_name: string
  photo_url: string
  language_code: string
}

interface LoginResponse {
  token: string
  user: User
}

export const useAuth = () => {
  const { initData, isTMA } = useTelegram()
  const user = ref<User | null>(null)
  const token = useCookie<string | null>('token')

  const login = async () => {
    if (!isTMA.value || !initData.value) {
      console.error('Not in Telegram Mini App')
      return
    }

    const { data } = await useFetch<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: { initData: initData.value }
    })

    if (data.value) {
      token.value = data.value?.token || null
      user.value = data.value?.user || null
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
  }

  return {
    user,
    token,
    login,
    logout,
    isAuthenticated: computed(() => !!token.value)
  }
}
