import { ref } from 'vue'
import type { User } from 'firebase/auth'
// eslint-disable-next-line perfectionist/sort-named-imports
import { getAuth, onAuthStateChanged, signInWithCustomToken, signOut as firebaseSignOut } from 'firebase/auth'

import { getTelegramAuthToken } from '@/api/services/auth'
import { firebaseApp } from '@/config/firebase'
import { useAuthStore } from '@/stores/modules/auth'

import useTelegram from './useTelegram'

const auth = getAuth(firebaseApp)
let telegramUserInitialized = false
let authInitialized = false

const FIREBASE_TOKEN_KEY = 'firebase_custom_token'

/**
 * Получает initData из Telegram WebApp через useTelegram composable
 */
function getInitDataFromTelegram(): string | null {
  try {
    const telegram = useTelegram()
    const initData = telegram.initDataRaw.value

    if (initData) {
      console.log('[Auth] ✅ InitData получен из Telegram WebApp:', {
        hasInitData: !!initData,
        initDataLength: initData.length,
        preview: `${initData.substring(0, 50)}...`,
      })
      return initData
    }

    console.warn('[Auth] ⚠️ InitData не найден в Telegram WebApp')
    return null
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при получении initData из Telegram:', error)
    return null
  }
}

/**
 * Инициализирует Telegram пользователя из данных WebApp
 */
function initTelegramUser() {
  if (telegramUserInitialized) {
    console.log('[Auth] Telegram пользователь уже инициализирован')
    return
  }

  try {
    console.log('[Auth] 🔄 Инициализация Telegram пользователя...')
    const authStore = useAuthStore()
    const telegram = useTelegram()

    const user = telegram.initDataUnsafe.value?.user
    if (user) {
      console.log('[Auth] ✅ Telegram пользователь найден:', {
        id: user.id,
        firstName: user.first_name,
        username: user.username,
        isPremium: user.is_premium,
      })
      authStore.setTelegramUser(user)
      telegramUserInitialized = true
    }
    else {
      console.warn('[Auth] ⚠️ Telegram пользователь не найден в initDataUnsafe')
    }
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при инициализации Telegram пользователя:', error)
  }
}

/**
 * Аутентифицирует пользователя через Firebase Custom Token
 */
async function signInWithTelegram(initData: string): Promise<void> {
  try {
    console.log('[Auth] 🔄 Начало авторизации через Telegram...')
    console.log('[Auth] 📤 Отправка запроса на получение Firebase Custom Token...')

    // Получаем токен от Cloud Function
    const customToken = await getTelegramAuthToken(initData)

    console.log('[Auth] ✅ Firebase Custom Token получен:', {
      tokenLength: customToken.length,
      tokenPreview: `${customToken.substring(0, 20)}...`,
    })

    // Сохраняем токен в localStorage
    localStorage.setItem(FIREBASE_TOKEN_KEY, customToken)
    console.log('[Auth] 💾 Токен сохранен в localStorage')

    // Входим в Firebase Auth
    console.log('[Auth] 🔐 Вход в Firebase Auth...')
    const userCredential = await signInWithCustomToken(auth, customToken)

    console.log('[Auth] ✅ Успешная авторизация в Firebase:', {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
    })
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при авторизации через Telegram:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    // Очищаем токен при ошибке
    localStorage.removeItem(FIREBASE_TOKEN_KEY)
    throw error
  }
}

/**
 * Инициализирует аутентификацию Telegram пользователя
 */
async function initTelegramAuth(): Promise<void> {
  console.log('[Auth] 🚀 Инициализация Telegram авторизации...')

  if (authInitialized) {
    console.log('[Auth] ℹ️ Авторизация уже инициализирована')
    return
  }

  // Инициализируем Telegram пользователя
  initTelegramUser()

  // Проверяем, есть ли уже аутентифицированный пользователь
  const currentUser = auth.currentUser
  if (currentUser) {
    console.log('[Auth] ✅ Пользователь уже авторизован:', {
      uid: currentUser.uid,
    })
    authInitialized = true
    return
  }

  console.log('[Auth] ℹ️ Текущий пользователь не авторизован, начинаем процесс авторизации...')

  // Получаем initData из Telegram WebApp
  const initData = getInitDataFromTelegram()
  if (!initData) {
    console.warn('[Auth] ⚠️ Telegram initData не найден, авторизация невозможна')
    return
  }

  // Проверяем, есть ли сохраненный токен
  const savedToken = localStorage.getItem(FIREBASE_TOKEN_KEY)
  if (savedToken) {
    console.log('[Auth] 🔍 Найден сохраненный токен, проверяем валидность...')
    try {
      // Пытаемся использовать сохраненный токен
      const userCredential = await signInWithCustomToken(auth, savedToken)
      console.log('[Auth] ✅ Сохраненный токен валиден, пользователь авторизован:', {
        uid: userCredential.user.uid,
      })
      authInitialized = true
      return
    }
    catch (error) {
      console.warn('[Auth] ⚠️ Сохраненный токен невалиден, получаем новый:', {
        error: error instanceof Error ? error.message : String(error),
      })
      // Если токен невалиден, получаем новый
      localStorage.removeItem(FIREBASE_TOKEN_KEY)
    }
  }
  else {
    console.log('[Auth] ℹ️ Сохраненный токен не найден, получаем новый...')
  }

  // Получаем новый токен и входим
  try {
    await signInWithTelegram(initData)
    authInitialized = true
    console.log('[Auth] ✅ Авторизация успешно завершена')
  }
  catch (error) {
    console.error('[Auth] ❌ Не удалось инициализировать Telegram авторизацию:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorStack: error instanceof Error ? error.stack : undefined,
    })
  }
}

/**
 * Выход из Firebase Auth
 */
async function signOut(): Promise<void> {
  await firebaseSignOut(auth)
  localStorage.removeItem(FIREBASE_TOKEN_KEY)
  authInitialized = false
}

export function useAuth() {
  const authStore = useAuthStore()
  const firebaseUser = ref<User | null>(auth.currentUser)

  // Отслеживаем изменения состояния аутентификации
  onAuthStateChanged(auth, (user) => {
    console.log('[Auth] 🔄 Изменение состояния аутентификации:', {
      hasUser: !!user,
      uid: user?.uid,
    })
    firebaseUser.value = user
    if (user) {
      console.log('[Auth] ✅ Пользователь авторизован, обновляем store:', {
        uid: user.uid,
      })
      authStore.setFirebaseUser(user)
    }
    else {
      console.log('[Auth] ℹ️ Пользователь не авторизован, очищаем store')
      authStore.clearFirebaseUser()
    }
  })

  return {
    initTelegramUser,
    initTelegramAuth,
    signOut,
    firebaseUser,
    isFirebaseAuth: () => !!firebaseUser.value,
  }
}
