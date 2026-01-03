import { DefaultAPI } from '@/api/instance'
import { env } from '@/config/env'

/**
 * Получает Firebase Custom Token на основе Telegram initData
 * @param initData - Telegram WebApp initData (tgWebAppData)
 * @returns Firebase Custom Token
 */
export async function getTelegramAuthToken(initData: string): Promise<string> {
  const endpoint = '/api/telegram-auth'

  // Проверяем, что API_BASE_URL установлен в dev режиме
  if (env.IS_DEVELOPMENT && !env.API_BASE_URL) {
    const errorMessage
      = '❌ VITE_API_BASE_URL не установлен!\n\n'
        + 'Для локальной разработки установите переменную окружения:\n'
        + 'VITE_API_BASE_URL=https://your-app.vercel.app\n\n'
        + 'Создайте файл .env.local в корне проекта и добавьте:\n'
        + 'VITE_API_BASE_URL=https://your-app.vercel.app\n\n'
        + 'Или используйте Vercel CLI: vercel dev'

    console.error('[AuthAPI]', errorMessage)
    throw new Error('VITE_API_BASE_URL не установлен. См. консоль для инструкций.')
  }

  const fullUrl = env.API_BASE_URL
    ? `${env.API_BASE_URL}${endpoint}`
    : endpoint

  console.log('[AuthAPI] 🚀 Отправка запроса на получение Firebase Custom Token:', {
    endpoint,
    fullUrl,
    apiBaseUrl: env.API_BASE_URL || '(относительный путь - работает только на Vercel)',
    apiTimeout: env.API_TIMEOUT,
    withCredentials: env.WITH_CREDENTIALS,
    initDataLength: initData.length,
    initDataPreview: `${initData.substring(0, 50)}...`,
    isDevelopment: env.IS_DEVELOPMENT,
    isProduction: env.IS_PRODUCTION,
  })

  try {
    const response = await DefaultAPI.post<{ token: string }>(endpoint, {
      initData,
    })

    console.log('[AuthAPI] ✅ Ответ получен:', {
      status: response.status,
      statusText: response.statusText,
      hasToken: !!response.data?.token,
      tokenLength: response.data?.token?.length,
      tokenPreview: response.data?.token ? `${response.data.token.substring(0, 20)}...` : undefined,
    })

    if (!response.data?.token) {
      throw new Error('Token не найден в ответе сервера')
    }

    return response.data.token
  }
  catch (error: any) {
    console.error('[AuthAPI] ❌ Ошибка при запросе токена:', {
      error,
      errorMessage: error?.message,
      errorResponse: error?.response
        ? {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
          }
        : undefined,
      errorStack: error?.stack,
      requestUrl: fullUrl,
      requestMethod: 'POST',
    })
    throw error
  }
}

const Auth = {
  getTelegramAuthToken,
}

export default Auth
