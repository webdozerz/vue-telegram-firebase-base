import { readonly, ref } from 'vue'

const isVisible = ref(false)

/**
 * Composable для управления глобальным лоадером
 * @returns Объект с состоянием и методами управления лоадером
 */
export function useGlobalLoader() {
  /**
   * Показывает глобальный лоадер
   */
  function show() {
    isVisible.value = true
  }

  /**
   * Скрывает глобальный лоадер
   */
  function hide() {
    isVisible.value = false
  }

  return {
    isVisible: readonly(isVisible),
    show,
    hide,
  }
}
