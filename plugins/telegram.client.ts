import { defineNuxtPlugin } from 'nuxt/app'

export default defineNuxtPlugin(() => {
  // Инициализация @twa-dev/sdk только на клиенте
  // Плагин с суффиксом .client.ts выполняется только на клиенте
  if (typeof window !== 'undefined') {
    // Динамический импорт для избежания проблем с SSR
    import('@twa-dev/sdk').then((SDK) => {
      // @twa-dev/sdk автоматически инициализируется при импорте
      // Просто убеждаемся, что SDK загружен
      if (SDK.default) {
        // SDK по умолчанию экспортирует WebApp объект
        console.log('Telegram WebApp SDK initialized')
      }
    }).catch((error) => {
      console.warn('Failed to initialize @twa-dev/sdk:', error)
    })
  }
})
