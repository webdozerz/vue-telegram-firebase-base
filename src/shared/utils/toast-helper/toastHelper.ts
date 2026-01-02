import type { App } from 'vue'
import type { Composer } from 'vue-i18n'
import type { ToastServiceMethods } from 'primevue/toastservice'

import { i18n } from '@/plugins/i18n'
import type { ToastType } from '@/shared/types'

let toastService: ToastServiceMethods | null = null

/**
 * Инициализация Toast helper с экземпляром приложения
 * @param app - Экземпляр Vue приложения
 */
export const initToastHelper = (app: App) => {
  // Получаем ToastService из глобальных свойств или через provide
  toastService = app.config.globalProperties.$toast as ToastServiceMethods

  // Если не доступен через globalProperties, пытаемся получить через provide
  if (!toastService) {
    const toast = app._context.provides?.toast
    if (toast) {
      toastService = toast as ToastServiceMethods
    }
  }
}

/**
 * Показывает Toast уведомление вне Vue контекста
 * @param message - Сообщение или ключ i18n
 * @param type - Тип уведомления
 */
export const showToastMessage = (
  message: string,
  type: ToastType = 'success',
) => {
  if (!toastService) {
    console.warn('Toast helper not initialized. Call initToastHelper first.')
    return
  }

  // Пытаемся перевести сообщение через i18n, если ключ найден
  // Если ключ не найден - используем сообщение как есть без предупреждения
  const global = i18n.global as unknown as Composer
  const translatedMessage = global.te(message)
    ? global.t(message)
    : message

  toastService.add({
    severity: type,
    summary: translatedMessage,
    life: 5000,
    closable: false,
  })
}

/**
 * Показывает Toast уведомление об успехе
 * @param message - Сообщение или ключ i18n
 */
export const showSuccess = (message: string) => {
  showToastMessage(message, 'success')
}

/**
 * Показывает Toast уведомление об ошибке
 * @param message - Сообщение или ключ i18n
 */
export const showError = (message: string) => {
  showToastMessage(message, 'error')
}

/**
 * Показывает информационное Toast уведомление
 * @param message - Сообщение или ключ i18n
 */
export const showInfo = (message: string) => {
  showToastMessage(message, 'info')
}

/**
 * Показывает предупреждающее Toast уведомление
 * @param message - Сообщение или ключ i18n
 */
export const showWarn = (message: string) => {
  showToastMessage(message, 'warn')
}
