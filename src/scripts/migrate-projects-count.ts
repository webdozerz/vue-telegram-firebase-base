/* eslint-disable node/prefer-global/process */
import dotenv from 'dotenv'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

// Загружаем переменные окружения из .env файла
dotenv.config()

/**
 * Безопасно парсит JSON из переменной окружения
 */
function parseCredentialsJson(jsonString: string): any {
  try {
    return JSON.parse(jsonString)
  }
  catch {
    let cleaned = jsonString.trim()
    if ((cleaned.startsWith('\'') && cleaned.endsWith('\''))
      || (cleaned.startsWith('"') && cleaned.endsWith('"'))) {
      cleaned = cleaned.slice(1, -1)
    }
    return JSON.parse(cleaned)
  }
}

// Инициализация Firebase Admin
if (getApps().length === 0) {
  const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS
    || process.env.VITE_GOOGLE_APPLICATION_CREDENTIALS

  if (!credentialsJson) {
    console.error('❌ GOOGLE_APPLICATION_CREDENTIALS не установлена')
    process.exit(1)
  }

  try {
    const credentials = parseCredentialsJson(credentialsJson)
    if (credentials.private_key) {
      credentials.private_key = credentials.private_key.replace(/\\n/g, '\n')
    }

    initializeApp({
      credential: cert(credentials),
    })
    console.log('✅ Firebase Admin SDK инициализирован')
  }
  catch (error) {
    console.error('❌ Ошибка инициализации Firebase Admin:', error)
    process.exit(1)
  }
}

const db = getFirestore()

/**
 * Миграция: подсчет и обновление счетчика проектов для всех пользователей
 */
async function migrateProjectsCount() {
  console.log('🚀 Начало миграции projects_count...\n')

  try {
    // Получаем всех пользователей
    const usersSnapshot = await db.collection('users').get()
    console.log(`📊 Найдено пользователей: ${usersSnapshot.size}\n`)

    if (usersSnapshot.empty) {
      console.log('✅ Пользователи не найдены, миграция завершена')
      return
    }

    // Получаем все проекты для подсчета
    const projectsSnapshot = await db.collection('projects').get()
    const projectsByOwner = new Map<string, number>()

    // Подсчитываем проекты по владельцам
    projectsSnapshot.forEach((doc) => {
      const ownerId = doc.data().owner_id as string
      if (ownerId) {
        projectsByOwner.set(ownerId, (projectsByOwner.get(ownerId) || 0) + 1)
      }
    })

    console.log(`📊 Найдено проектов: ${projectsSnapshot.size}`)
    console.log(`📊 Уникальных владельцев: ${projectsByOwner.size}\n`)

    // Обновляем счетчики пользователей батчами
    const batchSize = 500 // Лимит Firestore
    const users = usersSnapshot.docs
    let updatedCount = 0
    let skippedCount = 0

    for (let i = 0; i < users.length; i += batchSize) {
      const batch = db.batch()
      const chunk = users.slice(i, i + batchSize)
      let chunkUpdated = 0

      chunk.forEach((userDoc) => {
        const userId = userDoc.id
        const projectsCount = projectsByOwner.get(userId) || 0
        const currentCount = userDoc.data().projects_count

        // Обновляем только если значение изменилось или отсутствует
        if (currentCount !== projectsCount) {
          batch.update(userDoc.ref, { projects_count: projectsCount })
          chunkUpdated++
        }
        else {
          skippedCount++
        }
      })

      if (chunkUpdated > 0) {
        await batch.commit()
        updatedCount += chunkUpdated
        console.log(
          `✅ Обновлено пользователей: ${updatedCount}/${users.length} (пропущено: ${skippedCount})`,
        )
      }
      else {
        skippedCount += chunk.length
      }
    }

    console.log('\n✅ Миграция завершена успешно!')
    console.log(`📊 Статистика:`)
    console.log(`   - Всего пользователей: ${users.length}`)
    console.log(`   - Обновлено: ${updatedCount}`)
    console.log(`   - Пропущено (уже актуально): ${skippedCount}`)
  }
  catch (error) {
    console.error('❌ Ошибка при выполнении миграции:', error)
    process.exit(1)
  }
}

// Запускаем миграцию
migrateProjectsCount()
  .then(() => {
    console.log('\n🎉 Миграция завершена')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Критическая ошибка:', error)
    process.exit(1)
  })
