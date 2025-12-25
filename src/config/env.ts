/// <reference types="../env.d.ts" />

interface EnvConfig {
  API_BASE_URL: string
  API_TIMEOUT: number
  WITH_CREDENTIALS: boolean
  IS_PRODUCTION: boolean
  IS_DEVELOPMENT: boolean
  APP_TITLE: string
  APP_VERSION: string
  GOOGLE_APPLICATION_CREDENTIALS: string | undefined
}

function getEnvVar(
  viteKey: keyof ImportMetaEnv,
  defaultValue?: string,
): string {
  const viteValue = import.meta.env?.[viteKey]
  if (viteValue) {
    return viteValue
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

export const env: EnvConfig = {
  // В dev режиме используем пустую строку для относительных путей (Vercel API routes)
  // В production должен быть установлен полный URL
  API_BASE_URL: getEnvVar('VITE_API_BASE_URL', import.meta.env.DEV ? '' : ''),
  API_TIMEOUT: Number.parseInt(
    getEnvVar('VITE_API_TIMEOUT', '30000'),
    10,
  ),
  WITH_CREDENTIALS: parseBoolean(
    getEnvVar('VITE_ENABLE_CREDENTIALS', 'true'),
  ),
  IS_PRODUCTION: import.meta.env.PROD,
  IS_DEVELOPMENT: import.meta.env.DEV,
  APP_TITLE: getEnvVar('VITE_APP_TITLE', 'PPHub'),
  APP_VERSION: getEnvVar('VITE_APP_VERSION', '0.0.1'),
  GOOGLE_APPLICATION_CREDENTIALS: import.meta.env.VITE_GOOGLE_APPLICATION_CREDENTIALS,
} as const

// Валидация при загрузке (только для production)
if (env.IS_PRODUCTION && !env.API_BASE_URL) {
  throw new Error('API_BASE_URL is required in production')
}
