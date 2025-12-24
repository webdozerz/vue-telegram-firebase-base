import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { ACCESS_TOKEN_KEY } from '@/shared/constants/tokens'
import type { TelegramWebApps } from '@/types/telegram'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY))

  const isAuth = computed(() => !!accessToken.value)

  const userEmail = ref<string>('')

  const telegramUser = ref<TelegramWebApps.WebAppUser | null>(null)

  function updateTokens(tokens: { accessToken: string }) {
    accessToken.value = tokens.accessToken
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken)
  }

  function clearTokens() {
    accessToken.value = null
    userEmail.value = ''
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  }

  function setTelegramUser(user: TelegramWebApps.WebAppUser) {
    telegramUser.value = user
  }

  return {
    accessToken,
    isAuth,
    userEmail,
    telegramUser,
    updateTokens,
    clearTokens,
    setTelegramUser,
  }
})
