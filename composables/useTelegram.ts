import { computed } from 'vue'

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        expand: () => void
        enableClosingConfirmation: () => void
        initData: string
        initDataUnsafe: {
          user: {
            id: string
            username: string
            first_name: string
            last_name: string
            photo_url: string
            language_code: string
          }
        }
      }
    }
  }
}

export const useTelegram = () => {
  const tg = window?.Telegram?.WebApp

  const initData = computed(() => tg?.initData || '')
  const user = computed(() => tg?.initDataUnsafe?.user)
  const isTMA = computed(() => !!tg)

  const launchApp = () => {
    if (tg) {
      tg.expand()
      tg.enableClosingConfirmation()
    }
  }

  return {
    tg,
    initData,
    user,
    isTMA,
    launchApp
  }
}
