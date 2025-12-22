import { initializeApp, getApps, cert, type App } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import type { ServiceAccount } from 'firebase-admin'
import certData from '../../cert.json'

let adminApp: App | null = null
let firestore: Firestore | null = null

/**
 * Инициализирует Firebase Admin SDK
 * Используется только на сервере для API endpoints и middleware
 * Поддерживает два способа аутентификации:
 * 1. JSON файл с service account key (приоритет)
 * 2. Переменные окружения (fallback)
 */
export function getFirebaseAdmin(): App {
  if (adminApp) {
    return adminApp
  }

  // Проверяем, не инициализировано ли уже приложение
  const existingApp = getApps().find((app: App) => app.name === '[DEFAULT]')
  if (existingApp) {
    adminApp = existingApp
    return adminApp
  }

  // Способ 1: Пытаемся использовать импортированный JSON файл
  adminApp = initializeApp({
    credential: cert(certData as ServiceAccount)
  })

  return adminApp
}

/**
 * Получает экземпляр Firestore для серверной части
 */
export function getFirestoreAdmin(): Firestore {
  if (firestore) {
    return firestore
  }

  const app = getFirebaseAdmin()
  firestore = getFirestore(app)

  return firestore
}
