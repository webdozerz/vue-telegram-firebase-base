import { initializeApp, getApps, cert, type App } from 'firebase-admin/app'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'
import { useRuntimeConfig } from '#imports'
import { readFileSync } from 'fs'
import { join } from 'path'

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

  // Способ 1: Пытаемся загрузить JSON файл с service account
  const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || join(process.cwd(), 'crypton-frontend-flow-firebase-adminsdk-eqfjf-ebbbd6480c.json')

  try {
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'))

    adminApp = initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.project_id
    })

    console.log('[firebase utils] Firebase Admin SDK initialized from JSON file', {
      projectId: serviceAccount.project_id,
      clientEmail: serviceAccount.client_email
    })

    return adminApp
  } catch (error) {
    // Если не удалось загрузить JSON файл, используем переменные окружения
    console.log('[firebase utils] JSON file not found, trying environment variables', {
      path: serviceAccountPath,
      error: error instanceof Error ? error.message : String(error)
    })

    const config = useRuntimeConfig()
    const projectId = config.firebaseProjectId
    const clientEmail = config.firebaseClientEmail
    const privateKey = config.firebasePrivateKey?.replace(/\\n/g, '\n')

    if (!projectId || !clientEmail || !privateKey) {
      throw new Error(
        'Firebase Admin SDK credentials are not configured. '
        + 'Please either:\n'
        + '1. Set GOOGLE_APPLICATION_CREDENTIALS environment variable pointing to service account JSON file, or\n'
        + '2. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY environment variables.'
      )
    }

    adminApp = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey
      }),
      projectId
    })

    console.log('[firebase utils] Firebase Admin SDK initialized from environment variables', {
      projectId,
      hasClientEmail: !!clientEmail
    })

    return adminApp
  }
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
