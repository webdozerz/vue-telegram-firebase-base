/* eslint-disable node/prefer-global/process */
import dotenv from 'dotenv'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'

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
 * Создает тестовый проект
 */
async function createTestProject() {
  console.log('🚀 Начало создания тестового проекта...\n')

  try {
    // Получаем первого пользователя из базы для owner_id
    // Или используем переданный через переменную окружения
    const ownerId = process.env.TEST_OWNER_ID

    if (!ownerId) {
      console.log('⚠️ TEST_OWNER_ID не установлен, пытаемся найти первого пользователя...')
      const usersSnapshot = await db.collection('users').limit(1).get()

      let userId: string

      if (usersSnapshot.empty) {
        console.log('⚠️ Пользователи не найдены в базе данных, создаем тестового пользователя...')
        // Создаем тестового пользователя с ID = telegram_id
        userId = `test_user_${Date.now()}`
        const newUserData = {
          telegram_id: userId,
          created_at: FieldValue.serverTimestamp(),
          projects_count: 0,
          username: 'test_user',
          display_name: 'Тестовый пользователь',
          avatar_url: null,
          bio: null,
          tech_stack: null,
        }

        await db.collection('users').doc(userId).set(newUserData)
        console.log(`✅ Тестовый пользователь создан с ID: ${userId}`)
      }
      else {
        const firstUser = usersSnapshot.docs[0]
        if (!firstUser) {
          console.error('❌ Не удалось получить первого пользователя')
          process.exit(1)
        }
        userId = firstUser.id
        console.log(`✅ Используем пользователя с ID: ${userId}`)
      }

      // Данные проекта
      const projectData = {
        title: 'Тестовый проект',
        description: 'Тестовое описание проекта',
        language: 'Vue',
        demo_url: null,
        repo_url: null,
        owner_id: userId,
        created_at: FieldValue.serverTimestamp(),
        score_avg: 0,
        score_count: 0,
      }

      console.log('📋 Данные проекта для создания:', {
        ...projectData,
        created_at: 'FieldValue.serverTimestamp()',
      })

      const docRef = await db.collection('projects').add(projectData)
      console.log('✅ Проект успешно создан с ID:', docRef.id)

      // Обновляем счетчик проектов пользователя
      try {
        const userRef = db.collection('users').doc(userId)
        const userDoc = await userRef.get()

        if (userDoc.exists) {
          const currentCount = userDoc.data()?.projects_count || 0
          await userRef.update({ projects_count: currentCount + 1 })
          console.log('✅ Счетчик проектов обновлен для пользователя:', userId)
        }
      }
      catch (counterError: any) {
        console.error('⚠️ Ошибка при обновлении счетчика проектов:', {
          error: counterError,
          errorCode: counterError?.code,
          errorMessage: counterError?.message,
        })
      }

      // Получаем созданный проект для проверки
      const createdDoc = await docRef.get()
      const createdData = createdDoc.data()
      console.log('\n✅ Проект успешно создан:')
      console.log('   ID:', docRef.id)
      console.log('   Название:', createdData?.title)
      console.log('   Описание:', createdData?.description)
      console.log('   Язык:', createdData?.language)
      console.log('   Владелец:', createdData?.owner_id)
      console.log('   Создан:', createdData?.created_at?.toDate?.() || createdData?.created_at)

      return docRef.id
    }
    else {
      console.log(`✅ Используем owner_id из переменной окружения: ${ownerId}`)

      // Проверяем, существует ли пользователь
      let userDoc = await db.collection('users').doc(ownerId).get()

      if (!userDoc.exists) {
        console.log(`⚠️ Пользователь с ID ${ownerId} не найден, создаем нового пользователя...`)

        // Создаем нового пользователя
        const newUserData = {
          telegram_id: ownerId,
          created_at: FieldValue.serverTimestamp(),
          projects_count: 0,
          username: null,
          display_name: `Пользователь ${ownerId}`,
          avatar_url: null,
          bio: null,
          tech_stack: null,
        }

        await db.collection('users').doc(ownerId).set(newUserData)
        console.log(`✅ Пользователь создан с ID: ${ownerId}`)

        // Получаем созданного пользователя
        userDoc = await db.collection('users').doc(ownerId).get()
      }
      else {
        console.log(`✅ Пользователь найден: ${ownerId}`)
      }

      // Данные проекта
      const projectData = {
        title: 'Тестовый проект',
        description: 'Тестовое описание проекта',
        language: 'Vue',
        demo_url: null,
        repo_url: null,
        owner_id: ownerId,
        created_at: FieldValue.serverTimestamp(),
        score_avg: 0,
        score_count: 0,
      }

      console.log('📋 Данные проекта для создания:', {
        ...projectData,
        created_at: 'FieldValue.serverTimestamp()',
      })

      const docRef = await db.collection('projects').add(projectData)
      console.log('✅ Проект успешно создан с ID:', docRef.id)

      // Обновляем счетчик проектов пользователя
      try {
        const userRef = db.collection('users').doc(ownerId)
        const userDoc = await userRef.get()

        if (userDoc.exists) {
          const currentCount = userDoc.data()?.projects_count || 0
          await userRef.update({ projects_count: currentCount + 1 })
          console.log('✅ Счетчик проектов обновлен для пользователя:', ownerId)
        }
      }
      catch (counterError: any) {
        console.error('⚠️ Ошибка при обновлении счетчика проектов:', {
          error: counterError,
          errorCode: counterError?.code,
          errorMessage: counterError?.message,
        })
      }

      // Получаем созданный проект для проверки
      const createdDoc = await docRef.get()
      const createdData = createdDoc.data()
      console.log('\n✅ Проект успешно создан:')
      console.log('   ID:', docRef.id)
      console.log('   Название:', createdData?.title)
      console.log('   Описание:', createdData?.description)
      console.log('   Язык:', createdData?.language)
      console.log('   Владелец:', createdData?.owner_id)
      console.log('   Создан:', createdData?.created_at?.toDate?.() || createdData?.created_at)

      return docRef.id
    }
  }
  catch (error) {
    console.error('❌ Ошибка при создании проекта:', error)
    if (error instanceof Error) {
      console.error('   Сообщение:', error.message)
      console.error('   Код:', (error as any)?.code)
      console.error('   Стек:', error.stack)
    }
    process.exit(1)
  }
}

// Запускаем создание проекта
createTestProject()
  .then((projectId) => {
    console.log(`\n🎉 Тестовый проект создан успешно! ID: ${projectId}`)
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Критическая ошибка:', error)
    process.exit(1)
  })
