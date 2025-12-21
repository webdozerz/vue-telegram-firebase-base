import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

// Хелпер для типизированных запросов
export const db = {
  users: supabase.from('users'),
  projects: supabase.from('projects'),
  ratings: supabase.from('ratings'),
  likes: supabase.from('likes'),
  comments: supabase.from('comments'),
  sessions: supabase.from('sessions')
}
