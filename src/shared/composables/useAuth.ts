import { ref } from 'vue'
import type { User } from 'firebase/auth'
// eslint-disable-next-line perfectionist/sort-named-imports
import { getAuth, onAuthStateChanged, signInWithCustomToken, signOut as firebaseSignOut } from 'firebase/auth'

import { Users } from '@/api/services'
import { getTelegramAuthToken } from '@/api/services/auth'
import { env } from '@/config/env'
import { firebaseApp } from '@/config/firebase'
import { useAuthStore } from '@/stores/modules/auth'
import type { TelegramWebApps } from '@/types/telegram'

import useLocalDevAuth from './useLocalDevAuth'
import useTelegram from './useTelegram'

const auth = getAuth(firebaseApp)
let telegramUserInitialized = false
let authInitialized = false

const FIREBASE_TOKEN_KEY = 'firebase_custom_token'

/**
 * Получает initData из Telegram WebApp через useTelegram composable
 * С fallback на локальную разработку (query параметры, localStorage)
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

    console.warn('[Auth] ⚠️ InitData не найден в Telegram WebApp, пробуем локальный fallback...')

    // Fallback для локальной разработки
    const localDevAuth = useLocalDevAuth()
    const fallbackInitData = localDevAuth.getInitData()

    if (fallbackInitData) {
      console.log('[Auth] ✅ InitData получен из локального fallback (query/localStorage):', {
        hasInitData: !!fallbackInitData,
        initDataLength: fallbackInitData.length,
        preview: `${fallbackInitData.substring(0, 50)}...`,
      })
      return fallbackInitData
    }

    console.warn('[Auth] ⚠️ InitData не найден ни в Telegram WebApp, ни в локальном fallback')
    return null
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при получении initData из Telegram:', error)

    // Пробуем fallback даже при ошибке
    try {
      const localDevAuth = useLocalDevAuth()
      const fallbackInitData = localDevAuth.getInitData()
      if (fallbackInitData) {
        console.log('[Auth] ✅ InitData получен из локального fallback после ошибки')
        return fallbackInitData
      }
    }
    catch (fallbackError) {
      console.error('[Auth] ❌ Ошибка при использовании локального fallback:', fallbackError)
    }

    return null
  }
}

/**
 * Преобразует данные пользователя из Firestore в формат TelegramWebApps.WebAppUser
 */
function convertFirestoreUserToTelegramUser(firestoreUser: any, telegramId: string): TelegramWebApps.WebAppUser {
  // Преобразуем telegramId в число, если это возможно
  let telegramIdNumber: number | undefined
  try {
    const parsed = Number.parseInt(telegramId, 10)
    if (!Number.isNaN(parsed)) {
      telegramIdNumber = parsed
    }
  }
  catch (error) {
    console.warn('[Auth] ⚠️ Не удалось преобразовать telegramId в число:', {
      telegramId,
      error,
    })
  }

  const username = firestoreUser.username || undefined
  const photoUrl = firestoreUser.avatar_url || undefined

  return {
    ...(telegramIdNumber !== undefined && { id: telegramIdNumber }),
    first_name: firestoreUser.display_name || firestoreUser.username || 'Пользователь',
    ...(username !== undefined && { username }),
    ...(photoUrl !== undefined && { photo_url: photoUrl }),
    is_premium: false,
  }
}

/**
 * Загружает данные пользователя из Firestore по Firebase UID
 */
async function loadTelegramUserFromFirestore(firebaseUid: string): Promise<void> {
  try {
    console.log('[Auth] 🔄 Попытка загрузить данные пользователя из Firestore:', {
      firebaseUid,
    })

    const authStore = useAuthStore()
    const userData = await Users.getUserById(firebaseUid)

    if (userData && userData.telegram_id) {
      const telegramUser = convertFirestoreUserToTelegramUser(userData, userData.telegram_id)
      console.log('[Auth] ✅ Данные пользователя загружены из Firestore:', {
        id: telegramUser.id,
        firstName: telegramUser.first_name,
        username: telegramUser.username,
      })
      authStore.setTelegramUser(telegramUser)
      telegramUserInitialized = true
    }
    else {
      console.warn('[Auth] ⚠️ Данные пользователя не найдены в Firestore или отсутствует telegram_id')
    }
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при загрузке данных пользователя из Firestore:', error)
  }
}

/**
 * Инициализирует Telegram пользователя из данных WebApp
 * Если данные недоступны, пытается загрузить из Firestore
 */
async function initTelegramUser(firebaseUid?: string): Promise<void> {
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
      console.log('[Auth] ✅ Telegram пользователь найден в initDataUnsafe:', {
        id: user.id,
        firstName: user.first_name,
        username: user.username,
        isPremium: user.is_premium,
      })
      authStore.setTelegramUser(user)
      telegramUserInitialized = true
      return
    }

    console.warn('[Auth] ⚠️ Telegram пользователь не найден в initDataUnsafe')

    // Если есть Firebase UID, пытаемся загрузить данные из Firestore
    if (firebaseUid) {
      console.log('[Auth] 🔄 Пытаемся загрузить данные пользователя из Firestore...')
      await loadTelegramUserFromFirestore(firebaseUid)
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
    console.log('[Auth] 🔄 Начало авторизации через Telegram...', {
      initDataLength: initData.length,
      initDataPreview: `${initData.substring(0, 50)}...`,
    })
    console.log('[Auth] 📤 Отправка запроса на получение Firebase Custom Token...')

    // Получаем токен от Cloud Function
    const customToken = await getTelegramAuthToken(initData)

    console.log('[Auth] ✅ Firebase Custom Token получен:', {
      tokenLength: customToken.length,
      tokenPreview: `${customToken.substring(0, 20)}...`,
    })

    // Сохраняем токен в localStorage
    try {
      localStorage.setItem(FIREBASE_TOKEN_KEY, customToken)
      console.log('[Auth] 💾 Токен сохранен в localStorage:', {
        storageKey: FIREBASE_TOKEN_KEY,
      })
    }
    catch (storageError) {
      console.error('[Auth] ⚠️ Не удалось сохранить токен в localStorage:', {
        error: storageError,
      })
    }

    // Входим в Firebase Auth
    console.log('[Auth] 🔐 Вход в Firebase Auth с custom token...')
    const userCredential = await signInWithCustomToken(auth, customToken)

    console.log('[Auth] ✅ Успешная авторизация в Firebase:', {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName,
      phoneNumber: userCredential.user.phoneNumber,
    })
  }
  catch (error) {
    console.error('[Auth] ❌ Ошибка при авторизации через Telegram:', {
      error,
      errorMessage: error instanceof Error ? error.message : String(error),
      errorCode: (error as any)?.code,
      errorStack: error instanceof Error ? error.stack : undefined,
    })
    // Очищаем токен при ошибке
    try {
      localStorage.removeItem(FIREBASE_TOKEN_KEY)
      console.log('[Auth] 🗑️ Токен удален из localStorage после ошибки')
    }
    catch (removeError) {
      console.error('[Auth] ⚠️ Не удалось удалить токен из localStorage:', removeError)
    }
    throw error
  }
}

/**
 * Инициализирует аутентификацию Telegram пользователя
 */
async function initTelegramAuth(): Promise<void> {
  console.log('[Auth] 🚀 Инициализация Telegram авторизации...', {
    authInitialized,
    telegramUserInitialized,
    currentUser: auth.currentUser?.uid,
    envConfig: {
      API_BASE_URL: env.API_BASE_URL || '(относительный путь)',
      API_TIMEOUT: env.API_TIMEOUT,
      WITH_CREDENTIALS: env.WITH_CREDENTIALS,
      IS_PRODUCTION: env.IS_PRODUCTION,
      IS_DEVELOPMENT: env.IS_DEVELOPMENT,
    },
    windowLocation: typeof window !== 'undefined'
      ? {
          hostname: window.location.hostname,
          href: window.location.href,
        }
      : undefined,
  })

  if (authInitialized) {
    console.log('[Auth] ℹ️ Авторизация уже инициализирована')
    return
  }

  // Проверяем, есть ли уже аутентифицированный пользователь
  const currentUser = auth.currentUser
  if (currentUser) {
    console.log('[Auth] ✅ Пользователь уже авторизован:', {
      uid: currentUser.uid,
    })
    // Инициализируем Telegram пользователя с Firebase UID
    await initTelegramUser(currentUser.uid)
    authInitialized = true
    return
  }

  // Инициализируем Telegram пользователя без Firebase UID (еще не авторизован)
  await initTelegramUser()

  console.log('[Auth] ℹ️ Текущий пользователь не авторизован, начинаем процесс авторизации...')

  // Получаем initData из Telegram WebApp (с fallback на локальную разработку)
  const initData = getInitDataFromTelegram()
  if (!initData) {
    const localDevAuth = useLocalDevAuth()
    if (localDevAuth.isLocalDev.value) {
      console.warn('[Auth] ⚠️ Telegram initData не найден в локальном режиме разработки.')
      console.warn('[Auth] 💡 Подсказка: Добавьте ?initData=<ваш_initData> в URL или установите через localStorage.setItem("telegram_webapp_initdata", "<ваш_initData>")')
    }
    else {
      console.warn('[Auth] ⚠️ Telegram initData не найден, авторизация невозможна')
    }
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
      // Пытаемся инициализировать Telegram пользователя после успешной авторизации
      if (!telegramUserInitialized) {
        console.log('[Auth] 🔄 Пытаемся инициализировать Telegram пользователя после авторизации...')
        // Используем void для вызова асинхронной функции без ожидания
        void initTelegramUser(user.uid)
      }
    }
    else {
      console.log('[Auth] ℹ️ Пользователь не авторизован, очищаем store')
      authStore.clearFirebaseUser()
      telegramUserInitialized = false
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
