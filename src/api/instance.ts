import type { XiorInstance } from 'xior'
import xior from 'xior'

import { env } from '@/config/env'

interface APIInstanceConfig {
  baseURL?: string
  timeout?: number
  withCredentials?: boolean
}

function createAPIInstance(config: APIInstanceConfig = {}): XiorInstance {
  const baseURL = config.baseURL ?? env.API_BASE_URL
  const timeout = config.timeout ?? env.API_TIMEOUT
  const withCredentials = config.withCredentials ?? env.WITH_CREDENTIALS

  console.log('[APIInstance] 🔧 Создание API инстанса:', {
    baseURL: baseURL || '(относительный путь)',
    timeout,
    withCredentials,
    configProvided: {
      hasBaseURL: !!config.baseURL,
      hasTimeout: config.timeout !== undefined,
      hasWithCredentials: config.withCredentials !== undefined,
    },
    envConfig: {
      API_BASE_URL: env.API_BASE_URL || '(пусто)',
      API_TIMEOUT: env.API_TIMEOUT,
      WITH_CREDENTIALS: env.WITH_CREDENTIALS,
    },
  })

  const instance = xior.create({
    baseURL,
    timeout,
    withCredentials,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // Добавляем interceptor для логирования запросов
  instance.interceptors.request.use(
    (config) => {
      console.log('[APIInstance] 📤 Исходящий запрос:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        fullUrl: baseURL ? `${baseURL}${config.url}` : config.url,
        baseURL: config.baseURL || '(относительный)',
        headers: config.headers,
      })
      return config
    },
    (error) => {
      console.error('[APIInstance] ❌ Ошибка в interceptor запроса:', error)
      return Promise.reject(error)
    },
  )

  // Добавляем interceptor для логирования ответов
  instance.interceptors.response.use(
    (response) => {
      console.log('[APIInstance] 📥 Входящий ответ:', {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        fullUrl: baseURL ? `${baseURL}${response.config.url}` : response.config.url,
      })
      return response
    },
    (error) => {
      console.error('[APIInstance] ❌ Ошибка в ответе:', {
        message: error?.message,
        response: error?.response
          ? {
              status: error.response.status,
              statusText: error.response.statusText,
              data: error.response.data,
            }
          : undefined,
        request: error?.config
          ? {
              method: error.config.method,
              url: error.config.url,
              fullUrl: baseURL ? `${baseURL}${error.config.url}` : error.config.url,
            }
          : undefined,
      })
      return Promise.reject(error)
    },
  )

  return instance
}

// Экспортируем инстансы
export const DefaultAPI = createAPIInstance()
