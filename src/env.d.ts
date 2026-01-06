/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_API_TIMEOUT?: string
  readonly VITE_ENABLE_CREDENTIALS?: string
  readonly VITE_APP_TITLE?: string
  readonly VITE_APP_VERSION?: string
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  readonly FIREBASE_CLIENT_EMAIL?: string
  readonly FIREBASE_PRIVATE_KEY?: string
  readonly JWT_SECRET?: string
  readonly TELEGRAM_BOT_TOKEN?: string
  readonly VITE_GOOGLE_APPLICATION_CREDENTIALS?: string
  readonly VITE_ADMIN_UIDS?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

