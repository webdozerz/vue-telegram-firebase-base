import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { ACCESS_TOKEN_KEY } from '@/shared/constants/tokens'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY))

  const isAuth = computed(() => !!accessToken.value)

  const userEmail = ref<string>('')

  function updateTokens(tokens: { accessToken: string }) {
    accessToken.value = tokens.accessToken
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken)
  }

  function clearTokens() {
    accessToken.value = null
    userEmail.value = ''
    localStorage.removeItem(ACCESS_TOKEN_KEY)
  }

  return {
    accessToken,
    isAuth,
    userEmail,
    updateTokens,
    clearTokens,
  }
})
