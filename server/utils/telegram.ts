import crypto from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'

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
  // В режиме разработки пропускаем валидацию
  if (process.env.NODE_ENV === 'development' && initDataRaw.startsWith('test:')) {
    const testParams = new URLSearchParams(initDataRaw.replace('test:', ''))
    return await findOrCreateTestUser(client, testParams)
  }

  // Реальная валидация для продакшена
  if (!BOT_TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN not configured')
  }

  if (!validateInitData(initDataRaw, BOT_TOKEN)) {
    throw new Error('Invalid Telegram initData')
  }

  return await findOrCreateUserFromInitData(client, initDataRaw)
}

/**
 * Валидация по алгоритму Telegram
 */
function validateInitData(initDataRaw: string, botToken: string): boolean {
  try {
    const urlParams = new URLSearchParams(initDataRaw)
    const hash = urlParams.get('hash')
    if (!hash) return false

    // Создаем data-check-string
    urlParams.delete('hash')
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n')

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

    return calculatedHash === hash
  } catch {
    return false
  }
}

/**
 * Находит или создает пользователя в НАШЕЙ БД на основе initData
 */
async function findOrCreateUserFromInitData(client: SupabaseClient, initDataRaw: string) {
  const urlParams = new URLSearchParams(initDataRaw)
  const userStr = urlParams.get('user')
  const authDate = urlParams.get('auth_date')

  if (!userStr) throw new Error('No user data in initData')

  const telegramUser = JSON.parse(userStr)

  // Ищем пользователя по telegram_id (как в нашей БД)
  const { data: existingUser } = await client
    .from('users')
    .select('*')
    .eq('telegram_id', telegramUser.id.toString())
    .single()

  let user
  if (existingUser) {
    // Обновляем существующего пользователя
    const { data: updatedUser } = await client
      .from('users')
      .update({
        username: telegramUser.username,
        display_name: buildDisplayName(telegramUser),
        avatar_url: telegramUser.photo_url,
        auth_date: authDate ? new Date(parseInt(authDate) * 1000).toISOString() : null,
        last_login: new Date().toISOString()
      })
      .eq('id', existingUser.id)
      .select()
      .single()

    user = updatedUser
  } else {
    // Создаем нового пользователя (структура как в нашей БД)
    const { data: newUser } = await client
      .from('users')
      .insert({
        telegram_id: telegramUser.id.toString(),
        username: telegramUser.username,
        display_name: buildDisplayName(telegramUser),
        avatar_url: telegramUser.photo_url,
        bio: null,
        tech_stack: [],
        auth_date: authDate ? new Date(parseInt(authDate) * 1000).toISOString() : null,
        last_login: new Date().toISOString()
      })
      .select()
      .single()

    user = newUser
  }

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

  // Создаем тестового пользователя
  const { data: newUser } = await client
    .from('users')
    .insert({
      telegram_id: telegramId,
      username: params.get('username') || 'testuser',
      display_name: params.get('first_name') || 'Test User',
      avatar_url: null,
      bio: 'Тестовый пользователь',
      tech_stack: ['vue', 'nuxt', 'javascript'],
      auth_date: new Date().toISOString(),
      last_login: new Date().toISOString()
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
