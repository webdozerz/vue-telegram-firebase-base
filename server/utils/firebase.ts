import { initializeApp, getApps, cert, type App } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import { useRuntimeConfig } from '#imports'

let adminApp: App | null = null
let firestore: Firestore | null = null

const config = useRuntimeConfig()

/**
 * Инициализирует Firebase Admin SDK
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
    credential: cert({
      projectId: config.firebaseProjectId,
      clientEmail: config.firebaseClientEmail,
      privateKey: config.firebasePrivateKey
    })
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
