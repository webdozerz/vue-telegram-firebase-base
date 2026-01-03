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

// Определяем production URL для локальной разработки
function getApiBaseUrl(): string {
  const envApiBaseUrl = import.meta.env.VITE_API_BASE_URL

  // Если установлен явно, используем его
  if (envApiBaseUrl) {
    return envApiBaseUrl
  }

  // В production режиме используем относительные пути (работает на Vercel)
  if (import.meta.env.PROD) {
    return ''
  }

  // В dev режиме пытаемся определить production URL из Vercel
  // Проверяем наличие переменной VERCEL_URL (устанавливается Vercel CLI)
  const vercelUrl = import.meta.env.VERCEL_URL
  if (vercelUrl) {
    return `https://${vercelUrl}`
  }

  // Если ничего не найдено, предупреждаем в консоли
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    console.warn(
      '[Env] ⚠️ VITE_API_BASE_URL не установлен. '
      + 'Для локальной разработки установите переменную окружения:\n'
      + 'VITE_API_BASE_URL=https://your-app.vercel.app\n\n'
      + 'Или используйте Vercel CLI: vercel dev',
    )
  }

  return ''
}

export const env: EnvConfig = {
  // API_BASE_URL: пустая строка для относительных путей (Vercel API routes в production)
  // В dev режиме должен быть установлен на production URL или использоваться vercel dev
  // Если API на другом домене, установите полный URL: https://api.example.com/api
  API_BASE_URL: getApiBaseUrl(),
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

// Валидация при загрузке удалена - пустая строка разрешена для относительных путей
