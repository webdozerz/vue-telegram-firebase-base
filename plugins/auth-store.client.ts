import { defineNuxtPlugin } from 'nuxt/app'
import { useAuthStore } from '../stores/auth'

export default defineNuxtPlugin(() => {
  // Инициализируем store при загрузке приложения на клиенте
  if (typeof window !== 'undefined') {
    const authStore = useAuthStore()
    authStore.init()
    console.log('[auth-store plugin] Store инициализирован', {
      hasToken: !!authStore.token
    })
  }
})
