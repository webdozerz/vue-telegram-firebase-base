import { createClient } from '@supabase/supabase-js'
import { useRuntimeConfig } from '#imports'
import type { Database } from '../../database.types'

/**
 * Создает Supabase клиент с service role ключом (обходит RLS)
 * Используется для операций создания/обновления пользователей на сервере
 */
export function createServiceClient() {
  const config = useRuntimeConfig()
  const supabaseUrl = config.public.supabaseUrl
  const supabaseServiceKey = config.supabaseServiceKey

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('SUPABASE_URL and SUPABASE_KEY must be set in environment variables')
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}
