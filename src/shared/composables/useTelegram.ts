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

  console.log('INIT DATA RAW', initDataRaw.value)
  console.log('INIT DATA UNSAFE', initDataUnsafe.value)

  return {
    isMobile,
    initDataRaw,
    initDataUnsafe,
  }
}
