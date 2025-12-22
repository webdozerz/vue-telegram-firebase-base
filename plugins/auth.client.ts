import { useAuth } from '../composables/useAuth'
import { useTelegram } from '../composables/useTelegram'
import { defineNuxtPlugin } from 'nuxt/app'

export default defineNuxtPlugin(async () => {
  const { autoAuth, isAuthenticated } = useAuth()
  const { isTMA } = useTelegram()

  // Пытаемся авторизоваться при загрузке приложения
  const attemptAuth = async (retries = 5, delay = 500): Promise<void> => {
    // Если уже авторизован, ничего не делаем
    if (isAuthenticated.value) {
      return
    }

    // Если не в Telegram Mini App, не пытаемся авторизоваться
    if (!isTMA.value) {
      return
    }

    // Пытаемся авторизоваться
    const success = await autoAuth()

    if (success) {
      return
    }

    // Если не удалось и есть попытки, ждем и повторяем
    // (на случай, если Telegram Web App еще не инициализирован)
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay))
      return attemptAuth(retries - 1, delay)
    }
  }

  // Запускаем попытку авторизации
  await attemptAuth()
})
