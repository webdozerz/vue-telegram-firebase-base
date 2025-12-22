import { defineNuxtPlugin, useHead } from 'nuxt/app'

declare global {
  interface Window {
    Telegram?: {
      WebApp?: unknown
    }
  }
}

export default defineNuxtPlugin(() => {
  // Подключение официального скрипта Telegram Web App
  // Плагин с суффиксом .client.ts выполняется только на клиенте
  useHead({
    script: [
      {
        src: 'https://telegram.org/js/telegram-web-app.js',
        defer: true,
        onload: () => {
          // Скрипт автоматически создает window.Telegram.WebApp при загрузке
          if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
            console.log('Telegram WebApp SDK initialized')
          }
        }
      }
    ]
  })
})
