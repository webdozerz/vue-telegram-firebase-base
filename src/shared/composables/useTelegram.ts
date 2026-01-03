import { computed } from 'vue'
import { useMiniApp } from 'vue-tg'

export default function useTelegram() {
  type PlatformType
    = | 'android'
      | 'android_x'
      | 'ios'
      | 'macos'
      | 'tdesktop'
      | 'weba'
      | 'webk'
      | 'unigram'
      | 'unknown'

  const miniApp = useMiniApp()

  const currentPlatform = computed(() => miniApp.platform)
  const mobilePlatforms: PlatformType[] = ['android', 'android_x', 'ios', 'unigram']

  const isMobile = computed(() => mobilePlatforms.includes(currentPlatform.value as PlatformType))

  const initDataRaw = computed(() => miniApp.initData)
  const initDataUnsafe = computed(() => miniApp.initDataUnsafe)
  const nativeTelegram = computed(() => {
    if (typeof window === 'undefined') {
      return null
    }
    return (window as any).Telegram?.WebApp
  })

  // Логируем состояние при инициализации
  console.log('[Telegram] 📊 Инициализация useTelegram:', {
    platform: currentPlatform.value,
    isMobile: isMobile.value,
    initDataRaw: {
      hasData: !!initDataRaw.value,
      length: initDataRaw.value?.length,
      preview: initDataRaw.value ? `${initDataRaw.value.substring(0, 50)}...` : undefined,
    },
    initDataUnsafe: {
      hasData: !!initDataUnsafe.value,
      hasUser: !!initDataUnsafe.value?.user,
      user: initDataUnsafe.value?.user
        ? {
            id: initDataUnsafe.value.user.id,
            first_name: initDataUnsafe.value.user.first_name,
            username: initDataUnsafe.value.user.username,
          }
        : undefined,
    },
    nativeTelegram: {
      available: !!nativeTelegram.value,
      hasTelegram: typeof window !== 'undefined' && !!(window as any).Telegram,
      version: nativeTelegram.value?.version,
      platform: nativeTelegram.value?.platform,
    },
  })

  return {
    isMobile,
    initDataRaw,
    initDataUnsafe,
    nativeTelegram,
  }
}
