/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT?: string
  readonly VITE_ENABLE_CREDENTIALS?: string
  readonly VITE_APP_TITLE?: string
  readonly VITE_APP_VERSION?: string
  readonly FIREBASE_API_KEY?: string
  readonly FIREBASE_AUTH_DOMAIN?: string
  readonly FIREBASE_PROJECT_ID?: string
  readonly FIREBASE_STORAGE_BUCKET?: string
  readonly FIREBASE_MESSAGING_SENDER_ID?: string
  readonly FIREBASE_APP_ID?: string
  readonly FIREBASE_CLIENT_EMAIL?: string
  readonly FIREBASE_PRIVATE_KEY?: string
  readonly JWT_SECRET?: string
  readonly TELEGRAM_BOT_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare global {
  interface Window {
    __APP_CONFIG?: {
      VITE_API_BASE_URL?: string
      VITE_API_TIMEOUT?: string
      VITE_ENABLE_CREDENTIALS?: string
      VITE_APP_TITLE?: string
      VITE_APP_VERSION?: string
      FIREBASE_API_KEY?: string
      FIREBASE_AUTH_DOMAIN?: string
      FIREBASE_PROJECT_ID?: string
      FIREBASE_STORAGE_BUCKET?: string
      FIREBASE_MESSAGING_SENDER_ID?: string
      FIREBASE_APP_ID?: string
      FIREBASE_CLIENT_EMAIL?: string
      FIREBASE_PRIVATE_KEY?: string
      JWT_SECRET?: string
      TELEGRAM_BOT_TOKEN?: string
    }
  }
}

