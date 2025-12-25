/**
 * Утилита для структурированного логирования ошибок
 */

interface ErrorLogContext {
  [key: string]: unknown
}

/**
 * Логирует ошибку с контекстом
 * @param message - Сообщение об ошибке
 * @param error - Объект ошибки
 * @param context - Дополнительный контекст для логирования
 */
export function logError(message: string, error: unknown, context?: ErrorLogContext): void {
  const errorInfo: ErrorLogContext = {
    message,
    error,
    errorMessage: error instanceof Error ? error.message : String(error),
    errorStack: error instanceof Error ? error.stack : undefined,
    ...context,
  }

  // Если это Firebase ошибка, добавляем специфичную информацию
  if (error && typeof error === 'object' && 'code' in error) {
    errorInfo.errorCode = (error as { code?: string }).code
  }

  console.error(message, errorInfo)
}

/**
 * Логирует предупреждение с контекстом
 * @param message - Сообщение предупреждения
 * @param context - Дополнительный контекст для логирования
 */
export function logWarning(message: string, context?: ErrorLogContext): void {
  console.warn(message, context || {})
}

/**
 * Логирует информационное сообщение с контекстом
 * @param message - Информационное сообщение
 * @param context - Дополнительный контекст для логирования
 */
export function logInfo(message: string, context?: ErrorLogContext): void {
  console.info(message, context || {})
}
