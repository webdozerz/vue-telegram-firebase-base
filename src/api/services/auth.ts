import { DefaultAPI } from '@/api/instance'

/**
 * Получает Firebase Custom Token на основе Telegram initData
 * @param initData - Telegram WebApp initData (tgWebAppData)
 * @returns Firebase Custom Token
 */
export async function getTelegramAuthToken(initData: string): Promise<string> {
  const response = await DefaultAPI.post<{ token: string }>('/api/telegram-auth', {
    initData,
  })
  return response.data.token
}

const Auth = {
  getTelegramAuthToken,
}

export default Auth
