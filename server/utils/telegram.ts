import crypto from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createServiceClient } from './supabase'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN

interface TelegramUser {
  id: string
  username: string
  first_name: string
  last_name: string
  photo_url: string
}

/**
 * Валидирует данные от Telegram и находит/создает пользователя в НАШЕЙ БД
 */
export async function validateAndGetUser(client: SupabaseClient, initDataRaw: string) {
  console.log('[telegram utils] validateAndGetUser: начало', {
    hasBotToken: !!BOT_TOKEN,
    nodeEnv: process.env.NODE_ENV,
    initDataLength: initDataRaw.length
  })

  // В режиме разработки пропускаем валидацию
  if (process.env.NODE_ENV === 'development' && initDataRaw.startsWith('test:')) {
    console.log('[telegram utils] validateAndGetUser: режим разработки, используем тестового пользователя')
    const testParams = new URLSearchParams(initDataRaw.replace('test:', ''))
    return await findOrCreateTestUser(client, testParams)
  }

  // Реальная валидация для продакшена
  if (!BOT_TOKEN) {
    console.error('[telegram utils] validateAndGetUser: TELEGRAM_BOT_TOKEN не настроен')
    throw new Error('TELEGRAM_BOT_TOKEN not configured')
  }

  console.log('[telegram utils] validateAndGetUser: валидация initData')
  const isValid = validateInitData(initDataRaw, BOT_TOKEN)
  console.log('[telegram utils] validateAndGetUser: результат валидации', { isValid })

  if (!isValid) {
    console.error('[telegram utils] validateAndGetUser: initData невалиден')
    throw new Error('Invalid Telegram initData')
  }

  console.log('[telegram utils] validateAndGetUser: валидация пройдена, получение/создание пользователя')
  const user = await findOrCreateUserFromInitData(client, initDataRaw)

  if (!user) {
    console.error('[telegram utils] validateAndGetUser: пользователь равен null')
    throw new Error('User is null after findOrCreateUserFromInitData')
  }

  console.log('[telegram utils] validateAndGetUser: успешно завершено', {
    userId: user.id,
    telegramId: user.telegram_id
  })

  return user
}

/**
 * Валидация по алгоритму Telegram
 */
function validateInitData(initDataRaw: string, botToken: string): boolean {
  try {
    console.log('[telegram utils] validateInitData: начало валидации', {
      initDataLength: initDataRaw.length,
      hasBotToken: !!botToken,
      botTokenLength: botToken.length
    })

    const urlParams = new URLSearchParams(initDataRaw)
    const hash = urlParams.get('hash')

    console.log('[telegram utils] validateInitData: проверка hash', {
      hasHash: !!hash,
      hashLength: hash?.length || 0
    })

    if (!hash) {
      console.error('[telegram utils] validateInitData: hash отсутствует в initData')
      return false
    }

    // Создаем data-check-string
    urlParams.delete('hash')
    const entries = Array.from(urlParams.entries())
    const dataCheckString = entries
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

    console.log('[telegram utils] validateInitData: data-check-string создан', {
      dataCheckStringLength: dataCheckString.length,
      paramsCount: entries.length
    })

    // Вычисляем secret_key
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest()

    // Вычисляем hash
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex')

    const isValid = calculatedHash === hash

    console.log('[telegram utils] validateInitData: результат валидации', {
      isValid,
      receivedHash: hash.substring(0, 10) + '...',
      calculatedHash: calculatedHash.substring(0, 10) + '...',
      hashesMatch: calculatedHash === hash
    })

    if (!isValid) {
      console.error('[telegram utils] validateInitData: хеши не совпадают', {
        receivedHashLength: hash.length,
        calculatedHashLength: calculatedHash.length
      })
    }

    return isValid
  } catch (error) {
    console.error('[telegram utils] validateInitData: исключение при валидации', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    })
    return false
  }
}

/**
 * Находит или создает пользователя в НАШЕЙ БД на основе initData
 */
async function findOrCreateUserFromInitData(client: SupabaseClient, initDataRaw: string) {
  console.log('[telegram utils] findOrCreateUserFromInitData: начало')

  const urlParams = new URLSearchParams(initDataRaw)
  const userStr = urlParams.get('user')
  const authDate = urlParams.get('auth_date')

  console.log('[telegram utils] findOrCreateUserFromInitData: парсинг initData', {
    hasUserStr: !!userStr,
    hasAuthDate: !!authDate
  })

  if (!userStr) {
    console.error('[telegram utils] findOrCreateUserFromInitData: нет user в initData')
    throw new Error('No user data in initData')
  }

  let telegramUser
  try {
    telegramUser = JSON.parse(userStr)
    console.log('[telegram utils] findOrCreateUserFromInitData: Telegram пользователь распарсен', {
      telegramId: telegramUser.id,
      username: telegramUser.username,
      firstName: telegramUser.first_name
    })
  } catch (error) {
    console.error('[telegram utils] findOrCreateUserFromInitData: ошибка парсинга user JSON', error)
    throw new Error('Invalid user data in initData')
  }

  // Ищем пользователя по telegram_id (как в нашей БД)
  console.log('[telegram utils] findOrCreateUserFromInitData: поиск пользователя в БД', {
    telegramId: telegramUser.id.toString()
  })

  const { data: existingUser, error: findError } = await client
    .from('users')
    .select('*')
    .eq('telegram_id', telegramUser.id.toString())
    .single()

  if (findError && findError.code !== 'PGRST116') {
    // PGRST116 - это "not found", это нормально
    console.error('[telegram utils] findOrCreateUserFromInitData: ошибка при поиске пользователя', {
      error: findError.message,
      code: findError.code
    })
    throw findError
  }

  // Используем service client для операций создания/обновления (обходит RLS)
  const serviceClient = createServiceClient()

  let user
  if (existingUser) {
    console.log('[telegram utils] findOrCreateUserFromInitData: пользователь найден, обновляем', {
      userId: existingUser.id,
      telegramId: existingUser.telegram_id
    })

    // Обновляем существующего пользователя через service client
    const { data: updatedUser, error: updateError } = await serviceClient
      .from('users')
      .update({
        username: telegramUser.username,
        display_name: buildDisplayName(telegramUser),
        avatar_url: telegramUser.photo_url
      })
      .eq('id', existingUser.id)
      .select()
      .single()

    if (updateError) {
      console.error('[telegram utils] findOrCreateUserFromInitData: ошибка при обновлении пользователя', {
        error: updateError.message,
        code: updateError.code,
        details: updateError.details
      })
      throw updateError
    }

    if (!updatedUser) {
      console.error('[telegram utils] findOrCreateUserFromInitData: updatedUser равен null после обновления')
      throw new Error('Failed to update user: updatedUser is null')
    }

    user = updatedUser
    console.log('[telegram utils] findOrCreateUserFromInitData: пользователь обновлен', {
      userId: user.id
    })
  } else {
    console.log('[telegram utils] findOrCreateUserFromInitData: пользователь не найден, создаем нового')

    // Создаем нового пользователя через service client (обходит RLS)
    const { data: newUser, error: insertError } = await serviceClient
      .from('users')
      .insert({
        telegram_id: telegramUser.id.toString(),
        username: telegramUser.username,
        display_name: buildDisplayName(telegramUser),
        avatar_url: telegramUser.photo_url,
        bio: null,
        tech_stack: []
      })
      .select()
      .single()

    if (insertError) {
      console.error('[telegram utils] findOrCreateUserFromInitData: ошибка при создании пользователя', {
        error: insertError.message,
        code: insertError.code,
        details: insertError.details
      })
      throw insertError
    }

    if (!newUser) {
      console.error('[telegram utils] findOrCreateUserFromInitData: newUser равен null после создания')
      throw new Error('Failed to create user: newUser is null')
    }

    user = newUser
    console.log('[telegram utils] findOrCreateUserFromInitData: пользователь создан', {
      userId: user.id,
      telegramId: user.telegram_id
    })
  }

  if (!user) {
    console.error('[telegram utils] findOrCreateUserFromInitData: user равен null перед возвратом')
    throw new Error('User is null after findOrCreate operation')
  }

  console.log('[telegram utils] findOrCreateUserFromInitData: успешно завершено', {
    userId: user.id,
    telegramId: user.telegram_id
  })

  return user
}

/**
 * Тестовый пользователь для разработки
 */
async function findOrCreateTestUser(client: SupabaseClient, params: URLSearchParams) {
  const telegramId = params.get('user_id') || '123456789'

  const { data: existingUser } = await client
    .from('users')
    .select('*')
    .eq('telegram_id', telegramId)
    .single()

  if (existingUser) {
    return existingUser
  }

  // Используем service client для создания тестового пользователя (обходит RLS)
  const serviceClient = createServiceClient()

  // Создаем тестового пользователя
  const { data: newUser } = await serviceClient
    .from('users')
    .insert({
      telegram_id: telegramId,
      username: params.get('username') || 'testuser',
      display_name: params.get('first_name') || 'Test User',
      avatar_url: null,
      bio: 'Тестовый пользователь',
      tech_stack: ['vue', 'nuxt', 'javascript']
    })
    .select()
    .single()

  return newUser
}

function buildDisplayName(telegramUser: TelegramUser) {
  if (telegramUser.first_name && telegramUser.last_name) {
    return `${telegramUser.first_name} ${telegramUser.last_name}`
  }
  return telegramUser.first_name || telegramUser.username || 'Telegram User'
}
