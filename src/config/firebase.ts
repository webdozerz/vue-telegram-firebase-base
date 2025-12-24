/// <reference types="../env.d.ts" />

import type { FirebaseApp } from 'firebase/app'
import { initializeApp } from 'firebase/app'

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

// Получаем конфигурацию Firebase из переменных окружения
const firebaseConfig = {
  apiKey: getEnvVar('VITE_FIREBASE_API_KEY'),
  authDomain: getEnvVar('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnvVar('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: getEnvVar('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnvVar('VITE_FIREBASE_APP_ID'),
}

// Инициализируем Firebase app
const firebaseApp: FirebaseApp = initializeApp(firebaseConfig)

export { firebaseApp }
