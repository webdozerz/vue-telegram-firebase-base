import { computed, ref } from 'vue'
import type { User } from 'firebase/auth'
import { defineStore } from 'pinia'

import { ACCESS_TOKEN_KEY } from '@/shared/constants/tokens'
import type { TelegramWebApps } from '@/types/telegram'

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY))

  const isAuth = computed(() => !!accessToken.value)

  const userEmail = ref<string>('')

  const telegramUser = ref<TelegramWebApps.WebAppUser | null>(null)

  const firebaseUser = ref<User | null>(null)

  const isFirebaseAuth = computed(() => !!firebaseUser.value)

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

  function setFirebaseUser(user: User) {
    firebaseUser.value = user
  }

  function clearFirebaseUser() {
    firebaseUser.value = null
  }

  return {
    accessToken,
    isAuth,
    userEmail,
    telegramUser,
    firebaseUser,
    isFirebaseAuth,
    updateTokens,
    clearTokens,
    setTelegramUser,
    setFirebaseUser,
    clearFirebaseUser,
  }
})
