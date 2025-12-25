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
 * Получает initData из sessionStorage
 */
function getInitDataFromStorage(): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    const initParamsStr = sessionStorage.getItem('_telegram_initParams')
    if (!initParamsStr) {
      return null
    }

    const initParams = JSON.parse(initParamsStr) as { tgWebAppData?: string }
    return initParams.tgWebAppData || null
  }
  catch {
    return null
  }
}

/**
 * Инициализирует Telegram пользователя из данных WebApp
 */
function initTelegramUser() {
  if (telegramUserInitialized) {
    return
  }

  try {
    const authStore = useAuthStore()
    const telegram = useTelegram()

    const user = telegram.initDataUnsafe.value?.user
    if (user) {
      authStore.setTelegramUser(user)
      telegramUserInitialized = true
    }
  }
  catch (error) {
    console.error('Error initializing Telegram user:', error)
  }
}

/**
 * Аутентифицирует пользователя через Firebase Custom Token
 */
async function signInWithTelegram(initData: string): Promise<void> {
  try {
    // Получаем токен от Cloud Function
    const customToken = await getTelegramAuthToken(initData)

    // Сохраняем токен в localStorage
    localStorage.setItem(FIREBASE_TOKEN_KEY, customToken)

    // Входим в Firebase Auth
    await signInWithCustomToken(auth, customToken)
  }
  catch (error) {
    console.error('Error signing in with Telegram:', error)
    // Очищаем токен при ошибке
    localStorage.removeItem(FIREBASE_TOKEN_KEY)
    throw error
  }
}

/**
 * Инициализирует аутентификацию Telegram пользователя
 */
async function initTelegramAuth(): Promise<void> {
  if (authInitialized) {
    return
  }

  // Инициализируем Telegram пользователя
  initTelegramUser()

  // Проверяем, есть ли уже аутентифицированный пользователь
  const currentUser = auth.currentUser
  if (currentUser) {
    authInitialized = true
    return
  }

  // Получаем initData из sessionStorage
  const initData = getInitDataFromStorage()
  if (!initData) {
    console.warn('Telegram initData not found in sessionStorage')
    return
  }

  // Проверяем, есть ли сохраненный токен
  const savedToken = localStorage.getItem(FIREBASE_TOKEN_KEY)
  if (savedToken) {
    try {
      // Пытаемся использовать сохраненный токен
      await signInWithCustomToken(auth, savedToken)
      authInitialized = true
      return
    }
    catch {
      // Если токен невалиден, получаем новый
      localStorage.removeItem(FIREBASE_TOKEN_KEY)
    }
  }

  // Получаем новый токен и входим
  try {
    await signInWithTelegram(initData)
    authInitialized = true
  }
  catch (error) {
    console.error('Failed to initialize Telegram auth:', error)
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
    firebaseUser.value = user
    if (user) {
      authStore.setFirebaseUser(user)
    }
    else {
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
