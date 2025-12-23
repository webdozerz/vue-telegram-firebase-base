/// <reference types="../env.d.ts" />

import process from 'node:process'

// Получаем process.env безопасно
function getProcessEnv(key: string): string | undefined {
  if (typeof process !== 'undefined' && process.env) {
    return process.env[key]
  }
  return undefined
}

interface EnvConfig {
  API_BASE_URL: string
  API_TIMEOUT: number
  WITH_CREDENTIALS: boolean
  IS_PRODUCTION: boolean
  IS_DEVELOPMENT: boolean
  APP_TITLE: string
  APP_VERSION: string
}

interface RuntimeConfig {
  VITE_API_BASE_URL?: string
  VITE_API_TIMEOUT?: string
  VITE_ENABLE_CREDENTIALS?: string
  VITE_APP_TITLE?: string
  VITE_APP_VERSION?: string
}

// Получаем runtime config из window.__APP_CONFIG (загружается через config.js в production)
function getRuntimeConfig(): RuntimeConfig | undefined {
  if (typeof window === 'undefined')
    return undefined
  return (window as Window & { __APP_CONFIG?: RuntimeConfig }).__APP_CONFIG
}

function getEnvVar(
  viteKey: keyof ImportMetaEnv,
  defaultValue?: string,
): string {
  const runtimeConfig = getRuntimeConfig()
  // Используем runtime config как основной источник
  const runtimeValue = runtimeConfig?.[viteKey as keyof typeof runtimeConfig]
  if (runtimeValue) {
    return runtimeValue
  }

  // Проверяем import.meta.env (Vite контекст)
  const viteValue = import.meta.env?.[viteKey]
  if (viteValue) {
    return viteValue
  }

  // Fallback для Node.js контекста: проверяем process.env
  const processValue = getProcessEnv(String(viteKey))
  if (processValue) {
    return processValue
  }

  if (defaultValue === undefined) {
    throw new Error(`Missing required environment variable: ${viteKey}`)
  }

  return defaultValue
}

function parseBoolean(value: string, defaultValue: boolean = false): boolean {
  if (!value)
    return defaultValue
  return value.toLowerCase() === 'true'
}

// Проверяем наличие import.meta.env для определения режима
const hasImportMetaEnv = typeof import.meta !== 'undefined' && import.meta.env
const isProduction = hasImportMetaEnv ? import.meta.env.PROD : (getProcessEnv('NODE_ENV') === 'production')
const isDevelopment = hasImportMetaEnv ? import.meta.env.DEV : (getProcessEnv('NODE_ENV') !== 'production')
const isNodeContext = !hasImportMetaEnv

export const env: EnvConfig = {
  // В Node.js контексте (скрипты) API_BASE_URL не обязателен
  API_BASE_URL: isNodeContext
    ? getEnvVar('VITE_API_BASE_URL', '')
    : getEnvVar('VITE_API_BASE_URL'),
  API_TIMEOUT: Number.parseInt(
    getEnvVar('VITE_API_TIMEOUT', '30000'),
    10,
  ),
  WITH_CREDENTIALS: parseBoolean(
    getEnvVar('VITE_ENABLE_CREDENTIALS', 'true'),
  ),
  IS_PRODUCTION: isProduction,
  IS_DEVELOPMENT: isDevelopment,
  APP_TITLE: getEnvVar('VITE_APP_TITLE', 'PPHub'),
  APP_VERSION: getEnvVar('VITE_APP_VERSION', '0.0.1'),
} as const

// Валидация при загрузке (только для браузерного контекста или production)
if (!isNodeContext && env.IS_PRODUCTION && !env.API_BASE_URL) {
  throw new Error('API_BASE_URL is required in production')
}
