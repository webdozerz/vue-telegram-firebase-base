import type { ComputedRef } from 'vue'
import { computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import type { TelegramWebApps } from '@/types/telegram'

import useTelegram from './useTelegram'

export interface UseBackButtonOptions {
  /**
   * Автоматически показывать кнопку, если есть история в роутере
   * @default false
   */
  autoShow?: boolean
  /**
   * Кастомный обработчик вместо router.back()
   * Если не указан, используется router.back()
   */
  onBack?: () => void
}

export function useBackButton(options?: UseBackButtonOptions) {
  const { autoShow = false, onBack } = options || {}
  const { nativeTelegram } = useTelegram()
  const router = useRouter()

  // Получаем доступ к BackButton API
  const backButton: ComputedRef<TelegramWebApps.BackButton | null> = computed(() => {
    return nativeTelegram.value?.BackButton || null
  })

  // Реактивное состояние видимости кнопки
  const isVisible = computed(() => {
    return backButton.value?.isVisible ?? false
  })

  // Обработчик нажатия на кнопку
  const handleBackClick = () => {
    if (onBack) {
      onBack()
    }
    else {
      router.back()
    }
  }

  // Показать кнопку
  const show = () => {
    if (backButton.value) {
      backButton.value.show()
    }
  }

  // Скрыть кнопку
  const hide = () => {
    if (backButton.value) {
      backButton.value.hide()
    }
  }

  // Установка обработчика нажатия
  onMounted(() => {
    if (backButton.value) {
      backButton.value.onClick(handleBackClick)

      // Автоматически показываем кнопку, если включена опция autoShow
      // и есть история в роутере
      if (autoShow && window.history.length > 1) {
        show()
      }
    }
  })

  // Очистка обработчика при размонтировании
  onUnmounted(() => {
    if (backButton.value) {
      backButton.value.offClick(handleBackClick)
    }
  })

  return {
    /**
     * Текущее состояние видимости кнопки
     */
    isVisible,
    /**
     * Показать кнопку "Назад"
     */
    show,
    /**
     * Скрыть кнопку "Назад"
     */
    hide,
    /**
     * Доступность BackButton API
     */
    isAvailable: computed(() => !!backButton.value),
  }
}
