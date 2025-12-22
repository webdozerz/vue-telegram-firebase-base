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

  // Проверяем, что используется service role key (начинается с eyJ или sb_)
  const isServiceKey = supabaseServiceKey.startsWith('eyJ') || supabaseServiceKey.startsWith('sb_')
  if (!isServiceKey) {
    console.warn('[supabase utils] createServiceClient: Предупреждение - ключ может быть не service role key')
  }

  console.log('[supabase utils] createServiceClient: создание service client', {
    hasUrl: !!supabaseUrl,
    hasServiceKey: !!supabaseServiceKey,
    serviceKeyPrefix: supabaseServiceKey?.substring(0, 10) + '...',
    isServiceKey
  })

  return createClient<Database>(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  })
}
