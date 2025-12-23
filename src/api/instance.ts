import type { XiorInstance } from 'xior'
import xior from 'xior'

import { env } from '@/config/env'

interface APIInstanceConfig {
  baseURL?: string
  timeout?: number
  withCredentials?: boolean
}

function createAPIInstance(config: APIInstanceConfig = {}): XiorInstance {
  const instance = xior.create({
    baseURL: config.baseURL ?? env.API_BASE_URL,
    timeout: config.timeout ?? env.API_TIMEOUT,
    withCredentials: config.withCredentials ?? env.WITH_CREDENTIALS,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return instance
}

// Экспортируем инстансы
export const DefaultAPI = createAPIInstance()
