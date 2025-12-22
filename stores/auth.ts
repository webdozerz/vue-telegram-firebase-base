import { defineStore } from 'pinia'
import type { FirestoreUser } from '../app/types/firestore.types'

const TOKEN_STORAGE_KEY = 'auth_token'

// Функция для чтения токена из localStorage
const getTokenFromStorage = (): string | null => {
  if (typeof window === 'undefined') {
    console.log('[auth store] getTokenFromStorage: window is undefined (SSR)')
    return null
  }
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    if (token) {
      console.log('[auth store] getTokenFromStorage: токен найден в localStorage', {
        tokenLength: token.length,
        tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
      })
    } else {
      console.log('[auth store] getTokenFromStorage: токен не найден в localStorage')
    }
    return token
  } catch (error) {
    console.error('[auth store] getTokenFromStorage: ошибка чтения из localStorage', error)
    return null
  }
}

// Функция для сохранения токена в localStorage
const saveTokenToStorage = (token: string | null): void => {
  if (typeof window === 'undefined') {
    console.log('[auth store] saveTokenToStorage: window is undefined (SSR), пропускаем сохранение')
    return
  }
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
      console.log('[auth store] saveTokenToStorage: токен сохранен в localStorage', {
        tokenLength: token.length,
        tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`
      })
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      console.log('[auth store] saveTokenToStorage: токен удален из localStorage')
    }
  } catch (error) {
    console.error('[auth store] saveTokenToStorage: ошибка сохранения в localStorage', error)
    // Игнорируем ошибки localStorage (например, в приватном режиме)
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as FirestoreUser | null,
    token: null as string | null,
    isLoading: false
  }),

  getters: {
    isAuthenticated: state => !!state.token && !!state.user
  },

  actions: {
    /**
     * Инициализирует store, загружая токен из localStorage
     */
    init() {
      if (typeof window !== 'undefined') {
        const savedToken = getTokenFromStorage()
        if (savedToken) {
          this.token = savedToken
          console.log('[auth store] init: токен загружен из localStorage')
        }
      }
    },

    /**
     * Устанавливает токен и пользователя
     */
    setAuth(token: string, user: FirestoreUser) {
      this.token = token
      this.user = user
      saveTokenToStorage(token)
      console.log('[auth store] setAuth: токен и пользователь установлены', {
        userId: user.id,
        telegramId: user.telegram_id
      })
    },

    /**
     * Устанавливает только пользователя (без изменения токена)
     */
    setUser(user: FirestoreUser) {
      this.user = user
      console.log('[auth store] setUser: пользователь обновлен', {
        userId: user.id,
        telegramId: user.telegram_id
      })
    },

    /**
     * Устанавливает состояние загрузки
     */
    setLoading(loading: boolean) {
      this.isLoading = loading
    },

    /**
     * Очищает токен и пользователя
     */
    clearAuth() {
      console.log('[auth store] clearAuth: очистка авторизации', {
        hadToken: !!this.token,
        hadUser: !!this.user
      })
      this.token = null
      this.user = null
      saveTokenToStorage(null)
    }
  }
})
