import { useAuthStore } from '@/stores/modules/auth'
import useTelegram from './useTelegram'

let telegramUserInitialized = false

export function useAuth() {
  const authStore = useAuthStore()
  const telegram = useTelegram()

  function initTelegramUser() {
    if (telegramUserInitialized) {
      return
    }

    const user = telegram.initDataUnsafe.value?.user
    if (user) {
      authStore.setTelegramUser(user)
      telegramUserInitialized = true
    }
  }

  return {
    initTelegramUser,
  }
}
