import { computed } from 'vue'

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        expand: () => void
        enableClosingConfirmation: () => void
        disableVerticalSwipes: () => void
        requestFullscreen: () => void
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
  // Безопасный доступ к Telegram WebApp только на клиенте
  // Используем computed для реактивности и защиты от SSR
  const tg = computed(() => {
    // Проверяем, что мы на клиенте (не на сервере)
    if (typeof window !== 'undefined' && typeof window.Telegram !== 'undefined') {
      return window.Telegram?.WebApp
    }
    return undefined
  })

  const initData = computed(() => tg.value?.initData || '')
  const user = computed(() => tg.value?.initDataUnsafe?.user)
  const isTMA = computed(() => !!tg.value)

  const launchApp = () => {
    const tgInstance = tg.value
    console.log('TG WebApp', tgInstance)
    if (tgInstance) {
      tgInstance.expand()
      tgInstance.enableClosingConfirmation()
      tgInstance.disableVerticalSwipes()
      tgInstance.requestFullscreen()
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
